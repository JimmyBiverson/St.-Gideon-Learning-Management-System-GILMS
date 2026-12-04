<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionTeachingAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AcademicMarkSubmissionService
{
    public function __construct(
        private InstitutionRoleAccess $institutionAccess,
        private OnlineExamAccessService $onlineExamAccess,
    ) {}

    /**
     * @param  Collection<int, InstitutionTeachingAssignment>  $assignments
     * @param  Collection<int, int>|null  $approvedAssignmentIds
     * @return Collection<int, InstitutionTeachingAssignment>
     */
    public function expectedAssignments(Collection $assignments, ?Collection $approvedAssignmentIds = null): Collection
    {
        $approvedIds = $approvedAssignmentIds?->flip();

        return $assignments
            ->groupBy(fn (InstitutionTeachingAssignment $assignment): string => Str::lower($assignment->learning_area))
            ->map(function (Collection $areaAssignments) use ($approvedIds): InstitutionTeachingAssignment {
                $approved = $areaAssignments->filter(
                    fn (InstitutionTeachingAssignment $assignment): bool => $approvedIds?->has($assignment->id) ?? false,
                );

                return $approved->where('is_active', true)->sortByDesc('id')->first()
                    ?? $approved->sortByDesc('id')->first()
                    ?? $areaAssignments->where('is_active', true)->sortByDesc('id')->first()
                    ?? $areaAssignments->sortByDesc('id')->first();
            })
            ->values();
    }

    /**
     * @param  array{score: numeric-string|int|float|null, grade: string|null, comment: string|null}  $data
     */
    public function saveDraft(
        User $teacher,
        int $assignmentId,
        int $studentId,
        array $data,
    ): InstitutionAcademicMarkSubmission {
        return DB::transaction(function () use ($teacher, $assignmentId, $studentId, $data): InstitutionAcademicMarkSubmission {
            $institutionId = $this->institutionIdFor($teacher);
            $institution = Institution::query()->findOrFail($institutionId);
            abort_unless($this->institutionAccess->hasPermission($teacher, 'reports.submit', $institution, request()), 403);
            $assignment = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institutionId)
                ->where('teacher_user_id', $teacher->id)
                ->where('is_active', true)
                ->lockForUpdate()
                ->findOrFail($assignmentId);
            $student = User::students()
                ->active()
                ->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institutionId)
                    ->where('status', 'active'))
                ->findOrFail($studentId);

            if (! InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $assignment->academic_period_id)
                ->where('academic_group_id', $assignment->academic_group_id)
                ->where('student_id', $student->id)
                ->where('status', 'active')
                ->exists()) {
                abort(404);
            }

            $period = AcademicPeriod::query()
                ->where('institution_id', $institutionId)
                ->findOrFail($assignment->academic_period_id);
            $submission = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->where('teaching_assignment_id', $assignment->id)
                ->where('student_id', $student->id)
                ->lockForUpdate()
                ->first();
            $score = $data['score'] ?? null;
            $grade = trim((string) ($data['grade'] ?? ''));
            if ($score === null && $grade === '') {
                throw ValidationException::withMessages([
                    'score' => 'Enter a score or a grade before saving a mark.',
                ]);
            }

            $gradingRules = $submission?->grading_rules_snapshot ?? ($period->grading_rules ?? []);
            $scale = AcademicGradingScale::display($gradingRules);
            $maximumScore = $scale['maximum'];
            if ($score !== null && (float) $score > $maximumScore) {
                throw ValidationException::withMessages([
                    'score' => "The score cannot exceed the period's maximum of {$maximumScore}.",
                ]);
            }
            if ($score !== null) {
                $grade = AcademicGradingScale::grade((float) $score, $scale) ?? $grade;
            }

            if ($submission && ! in_array($submission->status, ['draft', 'rejected'], true)) {
                throw ValidationException::withMessages([
                    'submission' => 'Only draft or returned marks can be edited.',
                ]);
            }

            $previousMark = $submission
                ? [
                    'status' => $submission->status,
                    'score' => $submission->score,
                    'grade' => $submission->grade,
                ]
                : null;
            $attributes = [
                'score' => $score,
                'grade' => $grade !== '' ? $grade : null,
                'comment' => $data['comment'] ?? null,
                'submitted_by' => $teacher->id,
                'status' => 'draft',
                'reviewed_by' => null,
                'review_note' => null,
                'reviewed_at' => null,
                'submitted_at' => null,
            ];

            if ($submission) {
                $submission->update($attributes);
            } else {
                $submission = InstitutionAcademicMarkSubmission::query()->create([
                    'institution_id' => $institutionId,
                    'academic_period_id' => $assignment->academic_period_id,
                    'academic_group_id' => $assignment->academic_group_id,
                    'teaching_assignment_id' => $assignment->id,
                    'student_id' => $student->id,
                    'period_name_snapshot' => $assignment->period_name_snapshot,
                    'level_snapshot' => $assignment->level_snapshot,
                    'group_name_snapshot' => $assignment->group_name_snapshot,
                    'learning_area_snapshot' => $assignment->learning_area,
                    'course_code_snapshot' => $assignment->course_code,
                    'grading_rules_snapshot' => $period->grading_rules ?? [],
                    ...$attributes,
                ]);
            }

            $this->audit($institutionId, $teacher, $student->id, 'academic_mark_submission.saved', [
                'submission_id' => $submission->id,
                'assignment_id' => $assignment->id,
                'period_id' => $assignment->academic_period_id,
                'group_id' => $assignment->academic_group_id,
                'learning_area' => $assignment->learning_area,
                'previous_mark' => $previousMark,
                'score' => $submission->score,
                'grade' => $submission->grade,
            ]);

            return $submission->refresh();
        });
    }

    public function submit(int $submissionId, User $teacher): InstitutionAcademicMarkSubmission
    {
        return DB::transaction(function () use ($submissionId, $teacher): InstitutionAcademicMarkSubmission {
            $institutionId = $this->institutionIdFor($teacher);
            $institution = Institution::query()->findOrFail($institutionId);
            abort_unless($this->institutionAccess->hasPermission($teacher, 'reports.submit', $institution, request()), 403);
            $submission = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->with('teachingAssignment')
                ->lockForUpdate()
                ->findOrFail($submissionId);

            if ($submission->submitted_by !== $teacher->id
                || $submission->teachingAssignment?->teacher_user_id !== $teacher->id
                || ! $submission->teachingAssignment?->is_active) {
                abort(404);
            }

            if ($submission->status !== 'draft') {
                throw ValidationException::withMessages([
                    'submission' => 'Only draft marks can be submitted for moderation.',
                ]);
            }

            if ($submission->score === null && $submission->grade === null) {
                throw ValidationException::withMessages([
                    'submission' => 'Enter a score or grade before submitting this mark.',
                ]);
            }

            $submission->update([
                'status' => 'submitted',
                'submitted_at' => now(),
            ]);

            $this->audit($institutionId, $teacher, $submission->student_id, 'academic_mark_submission.submitted', [
                'submission_id' => $submission->id,
                'assignment_id' => $submission->teaching_assignment_id,
                'period_id' => $submission->academic_period_id,
                'learning_area' => $submission->learning_area_snapshot,
            ]);

            return $submission->refresh();
        });
    }

    public function review(
        int $submissionId,
        User $reviewer,
        bool $approve,
        ?string $reviewNote,
    ): InstitutionAcademicMarkSubmission {
        return DB::transaction(function () use ($submissionId, $reviewer, $approve, $reviewNote): InstitutionAcademicMarkSubmission {
            $institutionId = $this->institutionIdFor($reviewer);
            $institution = Institution::query()->findOrFail($institutionId);
            $submission = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->lockForUpdate()
                ->findOrFail($submissionId);

            if (! $this->institutionAccess->hasPermission($reviewer, 'reports.approve', $institution, request())) {
                abort(403);
            }

            if ($submission->status !== 'submitted') {
                throw ValidationException::withMessages([
                    'submission' => 'Only submitted marks can be reviewed.',
                ]);
            }

            if ($submission->submitted_by === $reviewer->id) {
                throw ValidationException::withMessages([
                    'submission' => 'A reviewer cannot approve or return their own mark submission.',
                ]);
            }

            if (! $approve && trim((string) $reviewNote) === '') {
                throw ValidationException::withMessages([
                    'review_note' => 'Give a reason when returning a mark for correction.',
                ]);
            }

            $submission->update([
                'status' => $approve ? 'approved' : 'rejected',
                'reviewed_by' => $reviewer->id,
                'review_note' => $reviewNote,
                'reviewed_at' => now(),
            ]);

            $this->audit($institutionId, $reviewer, $submission->student_id, $approve
                ? 'academic_mark_submission.approved'
                : 'academic_mark_submission.returned', [
                    'submission_id' => $submission->id,
                    'assignment_id' => $submission->teaching_assignment_id,
                    'period_id' => $submission->academic_period_id,
                    'learning_area' => $submission->learning_area_snapshot,
                    'review_note' => $reviewNote,
                ]);

            return $submission->refresh();
        });
    }

    public function compileReport(int $studentId, int $periodId, User $actor): AcademicReport
    {
        return DB::transaction(function () use ($studentId, $periodId, $actor): AcademicReport {
            $institutionId = $this->institutionIdFor($actor);
            $institution = Institution::query()->findOrFail($institutionId);
            abort_unless($this->institutionAccess->hasPermission($actor, 'reports.publish', $institution, request()), 403);
            $student = User::students()
                ->active()
                ->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institutionId)
                    ->where('status', 'active'))
                ->lockForUpdate()
                ->findOrFail($studentId);
            $period = AcademicPeriod::query()
                ->where('institution_id', $institutionId)
                ->findOrFail($periodId);
            $enrollment = InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('student_id', $student->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->firstOrFail();

            if (AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('student_id', $student->id)
                ->exists()) {
                throw ValidationException::withMessages([
                    'student_id' => 'A report already exists for this learner and period.',
                ]);
            }

            $allAssignments = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('academic_group_id', $enrollment->academic_group_id)
                ->orderBy('learning_area')
                ->lockForUpdate()
                ->get();

            if ($allAssignments->isEmpty()) {
                throw ValidationException::withMessages([
                    'student_id' => 'No teaching assignments exist for this learner’s group and period.',
                ]);
            }

            $submissions = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('academic_group_id', $enrollment->academic_group_id)
                ->where('student_id', $student->id)
                ->where('status', 'approved')
                ->whereNull('academic_report_id')
                ->lockForUpdate()
                ->get();
            $assignments = $this->expectedAssignments($allAssignments, $submissions->pluck('teaching_assignment_id'));
            $submissions = $submissions
                ->whereIn('teaching_assignment_id', $assignments->modelKeys())
                ->keyBy('teaching_assignment_id');

            if ($assignments->contains(fn (InstitutionTeachingAssignment $assignment): bool => ! $submissions->has($assignment->id))) {
                throw ValidationException::withMessages([
                    'student_id' => 'Every learning area must have an approved mark before the report can be compiled.',
                ]);
            }

            $results = $assignments->map(function (InstitutionTeachingAssignment $assignment) use ($submissions): array {
                $submission = $submissions->get($assignment->id);

                return [
                    'item' => $submission->learning_area_snapshot,
                    'course_code' => $submission->course_code_snapshot,
                    'score' => $submission->score === null ? null : (float) $submission->score,
                    'grade' => $submission->grade,
                    'comment' => $submission->comment,
                ];
            })->all();

            $report = AcademicReport::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'submitted_by' => $actor->id,
                'period_name_snapshot' => $period->name,
                'level_snapshot' => $period->level,
                'grading_rules_snapshot' => $period->grading_rules ?? [],
                'results' => $results,
                'online_results' => $this->onlineExamAccess->snapshotResults($student, $period->id),
                'status' => 'draft',
            ]);

            InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->whereIn('id', $submissions->modelKeys())
                ->update(['academic_report_id' => $report->id]);

            $this->audit($institutionId, $actor, $student->id, 'academic_report.compiled', [
                'report_id' => $report->id,
                'period_id' => $period->id,
                'mark_submission_ids' => $submissions->modelKeys(),
            ]);

            return $report;
        });
    }

    private function institutionIdFor(User $user): int
    {
        $membership = $this->institutionAccess->currentMembership($user, request());
        abort_unless($membership?->institution instanceof Institution, 404);

        return $membership->institution_id;
    }

    /**
     * @param  array<string, mixed>  $details
     */
    private function audit(
        int $institutionId,
        User $actor,
        ?int $subjectUserId,
        string $action,
        array $details,
    ): void {
        InstitutionAuditLog::query()->create([
            'institution_id' => $institutionId,
            'actor_user_id' => $actor->id,
            'subject_user_id' => $subjectUserId,
            'action' => $action,
            'details' => $details,
            'created_at' => now(),
        ]);
    }
}
