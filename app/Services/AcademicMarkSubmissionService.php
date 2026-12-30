<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\Builder;

class AcademicMarkSubmissionService
{
    public function __construct(
        private InstitutionRoleAccess $institutionAccess,
        private OnlineExamAccessService $onlineExamAccess,
    ) {}

    public function eligibleLearners(InstitutionTeachingAssignment $assignment): Builder
    {
        $learners = User::students()->active()->whereHas('institutionMemberships', fn ($query) => $query
            ->where('institution_id', $assignment->institution_id)->where('status', 'active'));
        $period = fn ($query) => $query->where('institution_id', $assignment->institution_id)
            ->where('academic_period_id', $assignment->academic_period_id);
        $group = fn ($query) => $period($query)->where('academic_group_id', $assignment->academic_group_id)->where('status', 'active');
        if (! $assignment->lms_course_id) {
            return $learners->whereHas('academicEnrollments', $group);
        }

        $dates = $assignment->academicPeriod;

        return $learners->where(function ($query) use ($assignment, $group, $period, $dates): void {
            $query->whereHas('academicEnrollments', fn ($placement) => $group($placement)
                ->whereHas('subjects', fn ($subjects) => $subjects->whereKey($assignment->lms_course_id)))
                ->orWhere(fn ($legacy) => $legacy->whereHas('enrollments', fn ($entry) => $entry->ofCourse($assignment->lms_course_id)
                    ->whereDate('entry_date', '>=', $dates->starts_on)->whereDate('entry_date', '<=', $dates->ends_on))
                    ->where(fn ($eligible) => $eligible->whereHas('academicEnrollments', $group)->orWhereDoesntHave('academicEnrollments', $period)));
        });
    }

    public function registeredCourseIds(InstitutionAcademicEnrollment $placement, Collection $legacy): Collection
    {
        $period = $placement->academicPeriod;
        $start = $period->starts_on->toDateString();
        $end = $period->ends_on->toDateString();

        return $placement->subjects->pluck('id')->merge($legacy->filter(function ($enrollment) use ($start, $end): bool {
            $date = substr((string) $enrollment->entry_date, 0, 10);

            return $date >= $start && $date <= $end;
        })->pluck('course_id'))->unique();
    }

    public function recordedOrEnrolledAssignments(Collection $assignments, Collection $markedAssignmentIds, Collection $enrolledCourseIds): Collection
    {
        return $assignments->filter(fn ($assignment) => ! $assignment->lms_course_id
            || $markedAssignmentIds->contains($assignment->id) || $enrolledCourseIds->contains($assignment->lms_course_id));
    }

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
        ?int $physicalExamId = null,
    ): InstitutionAcademicMarkSubmission {
        return DB::transaction(function () use ($teacher, $assignmentId, $studentId, $data, $physicalExamId): InstitutionAcademicMarkSubmission {
            $institutionId = $this->institutionIdFor($teacher);
            $institution = Institution::query()->findOrFail($institutionId);
            abort_unless($this->institutionAccess->hasPermission($teacher, 'reports.submit', $institution, request()), 403);
            $period = AcademicPeriod::query()->where('institution_id', $institutionId)
                ->whereHas('teachingAssignments', fn ($query) => $query->whereKey($assignmentId)
                    ->where('teacher_user_id', $teacher->id)->where('is_active', true))
                ->lockForUpdate()->firstOrFail();
            $period->requireMarksEntry();
            $assignment = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('teacher_user_id', $teacher->id)
                ->where('is_active', true)
                ->lockForUpdate()
                ->findOrFail($assignmentId);
            $student = $this->eligibleLearners($assignment)->lockForUpdate()->findOrFail($studentId);
            if ($assignment->lms_course_id) {
                $placement = InstitutionAcademicEnrollment::firstOrCreate([
                    'institution_id' => $institutionId, 'academic_period_id' => $assignment->academic_period_id, 'student_id' => $student->id,
                ], [
                    'academic_group_id' => $assignment->academic_group_id, 'enrolled_by' => $teacher->id, 'status' => 'active',
                    'period_name_snapshot' => $assignment->period_name_snapshot, 'level_snapshot' => $assignment->level_snapshot,
                    'group_name_snapshot' => $assignment->group_name_snapshot, 'group_type_snapshot' => $assignment->academicGroup->group_type,
                ]);
                abort_unless((int) $placement->academic_group_id === (int) $assignment->academic_group_id && $placement->status === 'active', 404);
                if ($placement->wasRecentlyCreated) {
                    app(ClassTuitionService::class)->charge($placement);
                }
            }

            $exam = $physicalExamId === null ? null : InstitutionPhysicalExam::query()
                ->where('institution_id', $institutionId)
                ->where('teaching_assignment_id', $assignment->id)
                ->findOrFail($physicalExamId);
            $submission = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->where('teaching_assignment_id', $assignment->id)
                ->where('student_id', $student->id)
                ->where('physical_exam_id', $physicalExamId)
                ->lockForUpdate()
                ->first();
            $score = $data['score'] ?? null;
            $grade = trim((string) ($data['grade'] ?? ''));
            $state = $data['assessment_state'] ?? 'completed';
            $explicitStatus = $exam?->assessment_code && in_array($state, ['pending', 'absent', 'exempted'], true);
            if ($explicitStatus) {
                $score = null;
                $grade = '';
            }
            if ($score === null && $grade === '' && ! $explicitStatus) {
                throw ValidationException::withMessages([
                    'score' => 'Enter a score or a grade before saving a mark.',
                ]);
            }

            $gradingRules = $submission?->grading_rules_snapshot ?? ($period->grading_rules ?? []);
            if ($exam?->assessment_code && isset($gradingRules['weighted']['grades'])) {
                $gradingRules['scale'] = $gradingRules['weighted']['grades'];
            }
            if ($exam) {
                $gradingRules['maximum_score'] = $exam->maximum_score;
            }
            $scale = AcademicGradingScale::display($gradingRules);
            $maximumScore = $scale['maximum'];
            if ($score !== null && (float) $score > $maximumScore) {
                throw ValidationException::withMessages([
                    'score' => "The score cannot exceed the maximum of {$maximumScore}.",
                ]);
            }
            if ($score !== null) {
                $grade = AcademicGradingScale::grade((float) $score, $scale) ?? $grade;
            }
            if ($exam) {
                $grade = $score === null ? null : AcademicGradingScale::grade((float) $score, $scale);
                if ($grade === null && ! $explicitStatus) {
                    throw ValidationException::withMessages([
                        'score' => 'Enter a mark and make sure the academic period has a grading scale covering this score.',
                    ]);
                }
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
                'assessment_state' => $state,
                'comment' => array_key_exists('comment', $data) ? $data['comment'] : $submission?->comment,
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
                    'physical_exam_id' => $physicalExamId,
                    'student_id' => $student->id,
                    'period_name_snapshot' => $assignment->period_name_snapshot,
                    'level_snapshot' => $assignment->level_snapshot,
                    'group_name_snapshot' => $assignment->group_name_snapshot,
                    'learning_area_snapshot' => $assignment->learning_area,
                    'course_code_snapshot' => $assignment->course_code,
                    'grading_rules_snapshot' => $gradingRules,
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

    public function reportMarks(Collection $approvedMarks, Collection $physicalExams): Collection
    {
        if ($physicalExams->isEmpty()) {
            return $approvedMarks->whereNull('physical_exam_id')->take(1);
        }

        $marks = $approvedMarks->whereIn('physical_exam_id', $physicalExams->pluck('id'));

        return $marks->count() === $physicalExams->count() ? $marks : collect();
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

            InstitutionTeachingAssignment::where('institution_id', $institutionId)
                ->where('teacher_user_id', $teacher->id)->where('is_active', true)
                ->lockForUpdate()->findOrFail($submission->teaching_assignment_id);

            AcademicPeriod::where('institution_id', $institutionId)->lockForUpdate()
                ->findOrFail($submission->academic_period_id)->requireMarksEntry();

            if ($submission->status !== 'draft') {
                throw ValidationException::withMessages([
                    'submission' => 'Only draft marks can be submitted for moderation.',
                ]);
            }

            if ($submission->score === null && $submission->grade === null && ! in_array($submission->assessment_state, ['absent', 'exempted'], true)) {
                throw ValidationException::withMessages([
                    'submission' => 'Enter a score or grade before submitting this mark.',
                ]);
            }

            $submission->update([
                'status' => 'submitted',
                'submitted_by' => $teacher->id,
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

            // A complete marksheet needs one approval notice. Corrections need immediate attention.
            if ($approve && InstitutionAcademicMarkSubmission::where('institution_id', $institutionId)
                ->where('teaching_assignment_id', $submission->teaching_assignment_id)
                ->where('physical_exam_id', $submission->physical_exam_id)
                ->where('status', 'submitted')->exists()) {
                return $submission->refresh();
            }

            DB::afterCommit(function () use ($submission, $approve, $institutionId): void {
                $currentTeacher = InstitutionTeachingAssignment::where('institution_id', $institutionId)
                    ->whereKey($submission->teaching_assignment_id)->where('is_active', true)->value('teacher_user_id');
                $teacher = User::query()->whereKey($currentTeacher)
                    ->whereHas('institutionMemberships', fn ($query) => $query
                        ->where('institution_id', $institutionId)->where('status', 'active'))->first();
                if ($teacher) {
                    app(NotificationAudienceService::class)->academicUpdate(
                        $teacher, $approve ? 'Marks approved' : 'Marks returned for correction',
                        'Open your marksheet to see the review for '.$submission->learning_area_snapshot.'.',
                        route('school-academics.reports.index', [
                            'task' => 'marks', 'sheet_assignment' => $submission->teaching_assignment_id,
                            'sheet_exam' => $submission->physical_exam_id,
                        ], false),
                    );
                }
            });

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
            $weighted = $period->grading_rules['weighted'] ?? null;
            $enrollment = InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('student_id', $student->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->firstOrFail();

            $previous = AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->where('academic_period_id', $period->id)
                ->where('student_id', $student->id)
                ->lockForUpdate()->first();
            if ($previous && ($previous->status !== 'draft' || $previous->revision < 2 || $previous->results !== [])) {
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
                ->with('physicalExam:id,title,assessment_code')
                ->get();
            $allAssignments = $this->recordedOrEnrolledAssignments(
                $allAssignments, $submissions->pluck('teaching_assignment_id'), $this->registeredCourseIds($enrollment, $student->enrollments()->get(['course_id', 'entry_date'])),
            );
            if ($allAssignments->isEmpty()) {
                throw ValidationException::withMessages(['student_id' => 'No reporting subjects apply to this learner.']);
            }
            $exams = InstitutionPhysicalExam::query()->where('institution_id', $institutionId)
                ->when($weighted, fn ($query) => $query->whereIn('assessment_code', array_column($weighted['assessments'], 'code')))
                ->whereIn('teaching_assignment_id', $allAssignments->modelKeys())->get()->groupBy('teaching_assignment_id');
            $submissions = $submissions->groupBy('teaching_assignment_id')
                ->map(fn (Collection $rows, int $id) => $weighted && $exams->get($id, collect())->count() !== count($weighted['assessments'])
                    ? collect() : $this->reportMarks($rows, $exams->get($id, collect())))
                ->filter(fn (Collection $rows) => $rows->isNotEmpty());
            $assignments = $this->expectedAssignments($allAssignments, $submissions->keys());

            if ($assignments->contains(fn (InstitutionTeachingAssignment $assignment): bool => ! $submissions->has($assignment->id))) {
                throw ValidationException::withMessages([
                    'student_id' => 'Every learning area must have an approved mark before the report can be compiled.',
                ]);
            }

            $scale = AcademicGradingScale::display($period->grading_rules ?? []);
            $engine = app(WeightedAcademicResults::class);
            $assignments->loadMissing('teacher:id,name');
            $results = $assignments->map(function (InstitutionTeachingAssignment $assignment) use ($submissions, $scale, $weighted, $engine): array {
                $rows = $submissions->get($assignment->id);
                $submission = $rows->first();
                if ($weighted) {
                    $marks = $rows->mapWithKeys(fn ($row) => [$row->physicalExam?->assessment_code => ['score' => $row->score, 'state' => $row->assessment_state]])->all();
                    $teacherName = preg_replace('/\s*\([^()]*\)\s*$/u', '', $assignment->teacher?->name ?? '');
                    $initials = collect(preg_split('/\s+/u', trim($teacherName), -1, PREG_SPLIT_NO_EMPTY))
                        ->map(fn ($part) => mb_strtoupper(mb_substr($part, 0, 1)).'.')->implode('');

                    return [
                        'item' => $assignment->learning_area, 'course_code' => strtoupper($assignment->course_code ?? ''),
                        'include_in_total' => $assignment->include_in_total, 'include_in_aggregate' => $assignment->include_in_aggregate,
                        'teacher_initials' => $initials,
                        ...$engine->subject($weighted, $marks),
                    ];
                }
                if ($submission->physical_exam_id) {
                    $earned = (float) $rows->sum('score');
                    $available = $rows->sum(fn ($row) => AcademicGradingScale::display($row->grading_rules_snapshot ?? [])['maximum']);
                    $score = $earned / $available * $scale['maximum'];

                    return [
                        'item' => $submission->learning_area_snapshot,
                        'course_code' => $submission->course_code_snapshot,
                        'score' => round($score, 2),
                        'grade' => AcademicGradingScale::grade($score, $scale),
                        'comment' => $rows->pluck('comment')->filter()->implode(' · ') ?: null,
                        'assessments' => $rows->map(fn ($row) => [
                            'title' => $row->physicalExam?->title,
                            'score' => (float) $row->score,
                            'maximum' => AcademicGradingScale::display($row->grading_rules_snapshot ?? [])['maximum'],
                            'grade' => $row->grade,
                        ])->values()->all(),
                    ];
                }

                return [
                    'item' => $submission->learning_area_snapshot,
                    'course_code' => $submission->course_code_snapshot,
                    'score' => $submission->score === null ? null : (float) $submission->score,
                    'grade' => $submission->grade,
                    'comment' => $submission->comment,
                ];
            })->all();
            $scored = collect($results)->whereNotNull('score');
            $overallScore = $scored->avg('score');
            $overallGrade = $overallScore === null ? null : AcademicGradingScale::grade($overallScore, $scale);

            $attributes = [
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'submitted_by' => $actor->id,
                'period_name_snapshot' => $period->name,
                'level_snapshot' => $period->level,
                'grading_rules_snapshot' => $period->grading_rules ?? [],
                'results' => $results,
                'academic_summary' => $weighted ? [
                    ...$engine->term($weighted, $results),
                    'group_id' => $enrollment->academic_group_id, 'group_name' => $enrollment->group_name_snapshot,
                    'admission_number' => $enrollment->admission_number, 'sex' => $enrollment->sex,
                ] : null,
                'summary' => ! $weighted && $submissions->flatten(1)->contains(fn ($row) => $row->physical_exam_id !== null) && $overallGrade !== null
                    ? sprintf('Overall physical exam grade: %s (%.2f%% average across %d scored learning areas).', $overallGrade, $overallScore / $scale['maximum'] * 100, $scored->count())
                    : null,
                'online_results' => $this->onlineExamAccess->snapshotResults($student, $period->id),
                'status' => 'draft',
            ];
            $report = $previous ? tap($previous)->update($attributes) : AcademicReport::query()->create($attributes);

            InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institutionId)
                ->whereIn('id', $submissions->only($assignments->modelKeys())->flatten(1)->pluck('id'))
                ->update(['academic_report_id' => $report->id]);

            $this->audit($institutionId, $actor, $student->id, 'academic_report.compiled', [
                'report_id' => $report->id,
                'period_id' => $period->id,
                'mark_submission_ids' => $submissions->only($assignments->modelKeys())->flatten(1)->pluck('id')->all(),
            ]);

            if ($weighted) {
                $this->refreshRankings($report, $weighted, $engine);
                $report->refresh();
            }

            return $report;
        });
    }

    private function refreshRankings(AcademicReport $report, array $policy, WeightedAcademicResults $engine): void
    {
        $groupId = $report->academic_summary['group_id'];
        $groups = [$groupId];
        if (($policy['ranking_scope'] ?? 'stream') === 'class') {
            $group = \App\Models\InstitutionAcademicGroup::where('institution_id', $report->institution_id)->findOrFail($groupId);
            $classId = $group->parent_id ?? $groupId;
            $groups = \App\Models\InstitutionAcademicGroup::where('institution_id', $report->institution_id)
                ->where(fn ($query) => $query->where('id', $classId)->orWhere('parent_id', $classId))->pluck('id')->all();
        }
        $cohort = InstitutionAcademicEnrollment::query()->where('institution_id', $report->institution_id)
            ->where('academic_period_id', $report->academic_period_id)->whereIn('academic_group_id', $groups)
            ->where('status', 'active')->pluck('student_id');
        $reports = AcademicReport::query()->where('institution_id', $report->institution_id)
            ->where('academic_period_id', $report->academic_period_id)->whereIn('student_id', $cohort)
            ->whereNotNull('academic_summary')->orderBy('id')->lockForUpdate()->get();
        $ranked = $engine->rank($policy, $reports->mapWithKeys(fn ($member) => [$member->id => $member->academic_summary])->all());
        foreach ($reports->where('status', '!=', 'published') as $member) {
            $member->update(['academic_summary' => [
                ...$member->academic_summary, 'position' => $ranked[$member->id]['position'] ?? null,
                'ranked' => count($ranked), 'enrolled' => $cohort->count(),
            ]]);
        }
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
