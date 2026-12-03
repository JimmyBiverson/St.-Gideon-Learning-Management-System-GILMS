<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Modules\Exam\Models\Exam;
use Modules\Exam\Models\ExamAttempt;

class OnlineExamAccessService
{
    public function __construct(
        private AcademicReportAccessService $reportAccess,
        private InstitutionRoleAccess $institutionAccess,
    ) {}

    public function assertCanStart(User $student, Exam $exam): void
    {
        $period = $this->periodFor($exam);
        if (! $period) {
            return;
        }

        $this->assertStudentBelongsToPeriod($student, $period);
        $decision = $this->reportAccess->accessDecision($student, $period->id);
        if ($decision['digital_accessible']) {
            return;
        }

        $attemptedExamIds = $this->attemptedExamIds($student, $period);
        if ($attemptedExamIds->contains($exam->id)) {
            return;
        }

        if ($attemptedExamIds->count() >= $period->online_exam_allowance) {
            throw ValidationException::withMessages([
                'exam' => 'The online-exam allowance for this period has been used. Verified fee clearance or a temporary digital grant is required.',
            ]);
        }
    }

    public function canViewResults(User $student, Exam $exam): bool
    {
        $period = $this->periodFor($exam);
        if (! $period) {
            return true;
        }

        $this->assertStudentBelongsToPeriod($student, $period);
        $decision = $this->reportAccess->accessDecision($student, $period->id);
        if ($decision['digital_accessible']) {
            return true;
        }

        return $this->attemptedExamIds($student, $period)
            ->take($decision['online_exam_allowance'])
            ->contains($exam->id);
    }

    /**
     * @return list<array{exam: string, score: float, total_marks: float, percentage: float, attempted_at: string|null}>
     */
    public function reportResults(User $student, int $periodId, ?array $snapshot = null): array
    {
        $period = AcademicPeriod::query()->findOrFail($periodId);
        $this->assertStudentBelongsToPeriod($student, $period);
        $decision = $this->reportAccess->accessDecision($student, $period->id);
        if ($decision['individual_hold']) {
            return [];
        }
        $results = $snapshot ?? $this->snapshotResults($student, $period->id);
        if (! $decision['digital_accessible']) {
            $allowedExamIds = $this->attemptedExamIds($student, $period)
                ->take($decision['online_exam_allowance'])
                ->all();
            $results = array_filter(
                $results,
                fn (array $result): bool => in_array((int) ($result['exam_id'] ?? 0), $allowedExamIds, true),
            );
        }

        return array_map(fn (array $result): array => [
            'exam' => $result['exam'],
            'score' => $result['score'],
            'total_marks' => $result['total_marks'],
            'percentage' => $result['percentage'],
            'attempted_at' => $result['attempted_at'],
        ], array_values($results));
    }

    /**
     * @return list<array{exam_id: int, exam: string, score: float, total_marks: float, percentage: float, attempted_at: string|null}>
     */
    public function snapshotResults(User $student, int $periodId): array
    {
        $period = AcademicPeriod::query()->findOrFail($periodId);
        $this->assertStudentBelongsToPeriod($student, $period);

        return ExamAttempt::query()
            ->where('user_id', $student->id)
            ->where('status', 'completed')
            ->whereHas('exam', fn ($query) => $query->where('academic_period_id', $period->id))
            ->with('exam:id,title,total_marks')
            ->orderByDesc('obtained_marks')
            ->orderByDesc('end_time')
            ->get()
            ->groupBy('exam_id')
            ->map(function (Collection $attempts): array {
                /** @var ExamAttempt $bestAttempt */
                $bestAttempt = $attempts->first();

                return [
                    'exam_id' => $bestAttempt->exam_id,
                    'exam' => $bestAttempt->exam->title,
                    'score' => (float) $bestAttempt->obtained_marks,
                    'total_marks' => (float) $bestAttempt->total_marks,
                    'percentage' => round($bestAttempt->percentage, 2),
                    'attempted_at' => $bestAttempt->end_time?->toIso8601String(),
                ];
            })
            ->values()
            ->all();
    }

    private function periodFor(Exam $exam): ?AcademicPeriod
    {
        return $exam->academic_period_id
            ? AcademicPeriod::query()->findOrFail($exam->academic_period_id)
            : null;
    }

    private function assertStudentBelongsToPeriod(User $student, AcademicPeriod $period): void
    {
        $membership = $this->institutionAccess->currentMembership($student, request());
        abort_unless($membership?->institution_id === $period->institution_id, 403);
    }

    /**
     * @return Collection<int, int>
     */
    private function attemptedExamIds(User $student, AcademicPeriod $period): Collection
    {
        return ExamAttempt::query()
            ->join('exams', 'exam_attempts.exam_id', '=', 'exams.id')
            ->where('exam_attempts.user_id', $student->id)
            ->where('exams.academic_period_id', $period->id)
            ->select('exam_attempts.exam_id')
            ->selectRaw('MIN(COALESCE(exam_attempts.start_time, exam_attempts.created_at)) as first_attempt_at')
            ->groupBy('exam_attempts.exam_id')
            ->orderBy('first_attempt_at')
            ->pluck('exam_attempts.exam_id')
            ->map(fn ($examId): int => (int) $examId);
    }
}
