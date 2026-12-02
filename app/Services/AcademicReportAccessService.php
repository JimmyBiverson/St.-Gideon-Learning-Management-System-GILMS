<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\ReportAccessRequest;
use App\Models\User;
use App\Notifications\SchoolPortalUpdate;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcademicReportAccessService
{
    public function __construct(
        private SchoolFeeLedgerService $ledger,
        private InstitutionRoleAccess $institutionAccess,
    ) {}

    public function createReport(
        User $student,
        AcademicPeriod $period,
        User $submittedBy,
        array $results,
        ?string $summary,
    ): AcademicReport {
        $institutionId = $this->institutionIdFor($student);
        abort_unless($period->institution_id === $institutionId, 404);

        return AcademicReport::query()->create([
            'institution_id' => $institutionId,
            'academic_period_id' => $period->id,
            'student_id' => $student->id,
            'submitted_by' => $submittedBy->id,
            'period_name_snapshot' => $period->name,
            'level_snapshot' => $period->level,
            'grading_rules_snapshot' => $period->grading_rules ?? [],
            'results' => $results,
            'summary' => $summary,
            'status' => 'draft',
        ]);
    }

    public function submit(int $reportId, User $actor): AcademicReport
    {
        return $this->transition($reportId, $actor, 'draft', 'submitted', [
            'submitted_by' => $actor->id,
            'submitted_at' => now(),
        ]);
    }

    public function approve(int $reportId, User $actor): AcademicReport
    {
        return $this->transition($reportId, $actor, 'submitted', 'approved', [
            'approved_by' => $actor->id,
            'approved_at' => now(),
        ]);
    }

    public function publish(int $reportId, User $actor): AcademicReport
    {
        $report = $this->transition($reportId, $actor, 'approved', 'published', [
            'published_by' => $actor->id,
            'published_at' => now(),
        ]);
        $report->student->notify(new SchoolPortalUpdate('reports'));

        return $report;
    }

    /** @return Collection<int, AcademicReport> */
    public function publishedReportsFor(User $student): Collection
    {
        return AcademicReport::query()
            ->where('institution_id', $this->institutionIdFor($student))
            ->where('student_id', $student->id)
            ->where('status', 'published')
            ->with('academicPeriod:id,name,level')
            ->latest('published_at')
            ->get([
                'id',
                'academic_period_id',
                'student_id',
                'period_name_snapshot',
                'level_snapshot',
                'summary',
                'published_at',
            ]);
    }

    /** @return array{balance_ugx: int, pending_ugx: int, accessible: bool, exception_expires_at: string|null} */
    public function accessDecision(User $student, int $periodId): array
    {
        $institutionId = $this->institutionIdFor($student);
        $statement = $this->ledger->statement($student, $periodId);
        $balance = $statement['totals']['balance_ugx'];
        $activeException = $balance > 0
            ? ReportAccessRequest::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $periodId)
                ->where('status', 'approved')
                ->where('expires_at', '>', now())
                ->latest('decided_at')
                ->first()
            : null;

        return [
            'balance_ugx' => $balance,
            'pending_ugx' => $statement['totals']['pending_ugx'],
            'accessible' => $balance === 0 || $activeException !== null,
            'exception_expires_at' => $activeException?->expires_at?->toIso8601String(),
        ];
    }

    public function requestTemporaryAccess(User $student, int $periodId, string $reason): ReportAccessRequest
    {
        return DB::transaction(function () use ($student, $periodId, $reason): ReportAccessRequest {
            $institutionId = $this->institutionIdFor($student);
            User::query()->lockForUpdate()->findOrFail($student->id);
            $period = AcademicPeriod::query()
                ->where('institution_id', $institutionId)
                ->findOrFail($periodId);

            if (! AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->where('status', 'published')
                ->exists()) {
                abort(404);
            }

            $decision = $this->accessDecision($student, $period->id);
            if ($decision['balance_ugx'] === 0) {
                throw ValidationException::withMessages([
                    'reason' => 'Your published report is already available.',
                ]);
            }

            if ($decision['accessible']) {
                throw ValidationException::withMessages([
                    'reason' => 'Temporary access has already been granted for this period.',
                ]);
            }

            $existingRequest = ReportAccessRequest::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->where('status', 'pending')
                ->latest('id')
                ->first();

            if ($existingRequest) {
                return $existingRequest;
            }

            return ReportAccessRequest::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'reason' => $reason,
                'status' => 'pending',
            ]);
        });
    }

    public function decideAccessRequest(
        int $requestId,
        User $decisionMaker,
        bool $approve,
        ?string $decisionReason,
        ?string $expiresAt,
    ): ReportAccessRequest {
        return DB::transaction(function () use ($requestId, $decisionMaker, $approve, $decisionReason, $expiresAt): ReportAccessRequest {
            $institutionId = $this->institutionIdFor($decisionMaker);
            $request = ReportAccessRequest::query()
                ->where('institution_id', $institutionId)
                ->lockForUpdate()
                ->findOrFail($requestId);

            if ($request->status !== 'pending') {
                throw ValidationException::withMessages([
                    'request' => 'This access request has already been decided.',
                ]);
            }

            if ($approve && (! $expiresAt || now()->greaterThanOrEqualTo($expiresAt))) {
                throw ValidationException::withMessages([
                    'expires_at' => 'An approved temporary access grant must have a future expiry.',
                ]);
            }

            $request->update([
                'status' => $approve ? 'approved' : 'denied',
                'decided_by' => $decisionMaker->id,
                'decision_reason' => $decisionReason,
                'expires_at' => $approve ? $expiresAt : null,
                'decided_at' => now(),
            ]);

            return $request->refresh();
        });
    }

    private function transition(int $reportId, User $actor, string $from, string $to, array $metadata): AcademicReport
    {
        return DB::transaction(function () use ($reportId, $actor, $from, $to, $metadata): AcademicReport {
            $institutionId = $this->institutionIdFor($actor);
            $report = AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->lockForUpdate()
                ->findOrFail($reportId);

            if ($report->status !== $from) {
                throw ValidationException::withMessages([
                    'report' => "Only {$from} reports can be moved to {$to}.",
                ]);
            }

            $report->update([...$metadata, 'status' => $to]);

            return $report->refresh();
        });
    }

    private function institutionIdFor(User $user): int
    {
        $membership = $this->institutionAccess->currentMembership($user, request());
        abort_unless($membership?->institution instanceof Institution, 404);

        return $membership->institution_id;
    }
}
