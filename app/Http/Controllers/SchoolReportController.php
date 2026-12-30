<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Models\User;
use App\Services\AcademicMarkSubmissionService;
use App\Services\AcademicGradingScale;
use App\Services\ReportCardTemplate;
use Illuminate\Support\Facades\DB;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionRoleAccess;
use App\Services\NotificationAudienceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SchoolReportController extends Controller
{
    public function index(
        Request $request,
        InstitutionRoleAccess $access,
        AcademicMarkSubmissionService $marks,
    ): Response
    {
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        $permissions = $access->permissionsFor($actor, $institution, $request);
        $canReviewMarks = in_array('reports.approve', $permissions, true);
        $canCompileReports = in_array('reports.publish', $permissions, true);
        $canPreviewReports = $canReviewMarks || $canCompileReports
            || array_intersect(['reports.comments.leadership', 'reports.comments.academics'], $permissions) !== [];
        $filters = $request->validate([
            'report_search' => ['nullable', 'string', 'max:100'],
            'period_id' => ['nullable', 'integer', 'min:1'],
            'report_status' => ['nullable', 'in:draft,submitted,reviewed,approved,published,revoked'],
            'review_assignment_id' => ['nullable', 'integer', 'min:1'],
        ]);

        $activeAssignments = InstitutionTeachingAssignment::query()
            ->where('institution_id', $institution->id)
            ->where('is_active', true)
            ->with(['academicGroup:id,name,group_type', 'academicPeriod:id,name,level,grading_rules,starts_on,ends_on,marks_open_at,marks_close_at', 'lmsCourse:id,title'])
            ->orderBy('period_name_snapshot')
            ->orderBy('group_name_snapshot')
            ->orderBy('learning_area')
            ->get();

        $entryAssignments = in_array('reports.submit', $permissions, true)
            ? $activeAssignments->where('teacher_user_id', $actor->id)->values()
            : collect();
        $canManageAcademics = in_array('institution.academics.manage', $permissions, true);
        $examAssignments = $entryAssignments;
        $requestedSheet = $entryAssignments->firstWhere('id', $request->integer('sheet_assignment'));
        $physicalExams = InstitutionPhysicalExam::query()->where('institution_id', $institution->id)
            ->orderBy('id')->get()->groupBy('teaching_assignment_id');

        $enrollments = InstitutionAcademicEnrollment::query()
            ->where('institution_id', $institution->id)
            ->where('status', 'active')
            ->with('student:id,name,email')
            ->latest('id')
            ->limit(1000)
            ->get();

        $submissionQuery = InstitutionAcademicMarkSubmission::query()
            ->where('institution_id', $institution->id)
            ->with([
                'student:id,name,email',
                'submittedBy:id,name',
                'reviewedBy:id,name',
                'academicPeriod:id,name',
                'academicGroup:id,name',
                'teachingAssignment:id,learning_area,course_code',
                'physicalExam:id,title',
            ]);

        if (! $canReviewMarks) {
            $submissionQuery->whereIn('teaching_assignment_id', $entryAssignments->pluck('id'));
        }

        $reviewQueue = $canReviewMarks
            ? (clone $submissionQuery)->where('status', 'submitted')
                ->when($filters['review_assignment_id'] ?? null, fn ($query, $assignmentId) => $query->where('teaching_assignment_id', $assignmentId))
                ->where('submitted_by', '!=', $actor->id)->oldest('submitted_at')->orderBy('id')->limit(500)->get()
            : collect();
        $submissionCard = fn (InstitutionAcademicMarkSubmission $submission): array => [
            'id' => $submission->id,
            'score' => $submission->score,
            'grade' => $submission->grade,
            'physical_exam_id' => $submission->physical_exam_id,
            'exam_title' => $submission->physicalExam?->title,
            'comment' => $submission->comment,
            'status' => $submission->status,
            'review_note' => $submission->review_note,
            'grading_scale' => AcademicGradingScale::display($submission->grading_rules_snapshot ?? []),
            'academic_report_id' => $submission->academic_report_id,
            'teaching_assignment_id' => $submission->teaching_assignment_id,
            'student_id' => $submission->student_id,
            'student' => [
                'id' => $submission->student?->id,
                'name' => $submission->student?->name,
                'email' => $submission->student?->email,
            ],
            'submitted_by' => [
                'id' => $submission->submittedBy?->id,
                'name' => $submission->submittedBy?->name,
            ],
            'reviewed_by' => $submission->reviewedBy
                ? ['id' => $submission->reviewedBy->id, 'name' => $submission->reviewedBy->name]
                : null,
            'academic_period' => [
                'id' => $submission->academicPeriod?->id,
                'name' => $submission->period_name_snapshot,
            ],
            'academic_group' => [
                'id' => $submission->academic_group_id,
                'name' => $submission->group_name_snapshot,
            ],
            'teaching_assignment' => [
                'id' => $submission->teaching_assignment_id,
                'learning_area' => $submission->learning_area_snapshot,
                'course_code' => $submission->course_code_snapshot,
            ],
        ];
        $submissionCards = $submissionQuery->latest('id')->limit(500)->get()->map($submissionCard)->values();
        $submissionsByAssignmentAndStudent = InstitutionAcademicMarkSubmission::query()
            ->where('institution_id', $institution->id)
            ->whereIn('teaching_assignment_id', $entryAssignments->pluck('id'))
            ->get(['id', 'teaching_assignment_id', 'student_id', 'physical_exam_id', 'score', 'grade', 'status', 'assessment_state', 'comment',
                'review_note', 'academic_report_id', 'grading_rules_snapshot'])
            ->map(fn ($mark) => [...$mark->only(['id', 'teaching_assignment_id', 'student_id', 'physical_exam_id', 'score',
                'grade', 'status', 'assessment_state', 'comment', 'review_note', 'academic_report_id']),
                'grading_scale' => AcademicGradingScale::display($mark->grading_rules_snapshot ?? []), 'exam_title' => null])
            ->groupBy(
            fn (array $submission): string => "{$submission['teaching_assignment_id']}:{$submission['student_id']}",
        );
        $enrollmentsByPeriodAndGroup = $enrollments->groupBy(
            fn (InstitutionAcademicEnrollment $enrollment): string => "{$enrollment->academic_period_id}:{$enrollment->academic_group_id}",
        );

        $assignments = $entryAssignments->map(function (InstitutionTeachingAssignment $assignment) use (
            $enrollmentsByPeriodAndGroup,
            $submissionsByAssignmentAndStudent,
            $physicalExams,
            $marks,
        ): array {
            $key = "{$assignment->academic_period_id}:{$assignment->academic_group_id}";
            $students = $assignment->lms_course_id
                ? $marks->eligibleLearners($assignment)->orderBy('name')->get(['id', 'name', 'email'])
                : $enrollmentsByPeriodAndGroup->get($key, collect())->pluck('student')->filter()->sortBy('name');
            $admissions = $enrollmentsByPeriodAndGroup->get($key, collect())->keyBy('student_id');
            $learners = $students
                ->map(function (User $student) use ($assignment, $submissionsByAssignmentAndStudent, $admissions): array {
                    $submissions = $submissionsByAssignmentAndStudent->get("{$assignment->id}:{$student->id}", collect());

                    return [
                        'id' => $student->id,
                        'name' => $student->name,
                        'email' => $student->email,
                        'admission' => $admissions->get($student->id)?->admission_number,
                        'submissions' => $submissions->values(),
                    ];
                })
                ->values();

            return [
                'id' => $assignment->id,
                'learning_area' => $assignment->learning_area,
                'subject_title' => $assignment->lmsCourse?->title,
                'course_code' => $assignment->course_code,
                'group_name' => $assignment->group_name_snapshot,
                'period_name' => $assignment->academicPeriod->name,
                'level' => $assignment->level_snapshot,
                'grading_scale' => AcademicGradingScale::display($assignment->academicPeriod->grading_rules ?? []),
                'physical_exams' => $physicalExams->get($assignment->id, collect())->map(fn ($exam) => [
                    ...$exam->only(['id', 'title', 'maximum_score', 'assessment_code', 'instructions']),
                    'scheduled_on' => $exam->scheduled_on?->toDateString(),
                ])->values(),
                'weighted' => $assignment->academicPeriod->grading_rules['weighted'] ?? null,
                'learners' => $learners,
            ];
        })->values();

        $compileTargets = collect();
        $reportQuery = AcademicReport::query()->where('institution_id', $institution->id);
        if (filled($filters['period_id'] ?? null)) {
            $reportQuery->where('academic_period_id', $filters['period_id']);
        }
        if (! $canPreviewReports && in_array('reports.submit', $permissions, true)) {
            $reportQuery->whereExists(function ($query) use ($actor): void {
                $query->from('institution_academic_enrollments as enrollment')
                    ->join('institution_teaching_assignments as assignment', fn ($join) => $join
                        ->on('assignment.institution_id', '=', 'enrollment.institution_id')
                        ->on('assignment.academic_period_id', '=', 'enrollment.academic_period_id')
                        ->on('assignment.academic_group_id', '=', 'enrollment.academic_group_id'))
                    ->whereColumn('enrollment.institution_id', 'academic_reports.institution_id')
                    ->whereColumn('enrollment.academic_period_id', 'academic_reports.academic_period_id')
                    ->whereColumn('enrollment.student_id', 'academic_reports.student_id')
                    ->where('enrollment.status', 'active')
                    ->where('assignment.is_active', true)
                    ->where('assignment.teacher_user_id', $actor->id);
            });
        }
        $reports = (clone $reportQuery)
            ->when(filled($filters['report_status'] ?? null), fn ($query) => $query->where('status', $filters['report_status']))
            ->when(filled($filters['report_search'] ?? null), function ($query) use ($filters): void {
                $term = '%'.$filters['report_search'].'%';
                $query->whereHas('student', fn ($student) => $student->where(fn ($student) => $student
                    ->where('name', 'like', $term)->orWhere('email', 'like', $term)));
            })
            ->with(['student:id,name,email', 'academicPeriod:id,name'])
            ->latest('id')
            ->limit(100)
            ->get([
                'id', 'student_id', 'submitted_by', 'academic_period_id', 'period_name_snapshot', 'status', 'revision',
                ...($canPreviewReports ? ['academic_summary', 'results', 'online_results', 'summary', 'staff_comments'] : []),
            ]);

        if ($canCompileReports) {
            $weightedPeriods = AcademicPeriod::where('institution_id', $institution->id)->whereNotNull('grading_rules->weighted')
                ->get(['id', 'grading_rules'])->mapWithKeys(fn ($period) => [$period->id => array_column($period->grading_rules['weighted']['assessments'], 'code')]);
            $approvedMarks = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institution->id)
                ->where('status', 'approved')
                ->whereNull('academic_report_id')
                ->get(['academic_period_id', 'academic_group_id', 'student_id', 'teaching_assignment_id', 'physical_exam_id'])
                ->groupBy(fn (InstitutionAcademicMarkSubmission $submission): string => "{$submission->academic_period_id}:{$submission->academic_group_id}:{$submission->student_id}:{$submission->teaching_assignment_id}");
            $allAssignments = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institution->id)
                ->get();
            $enrollments->loadMissing(['subjects:courses.id', 'academicPeriod:id,starts_on,ends_on']);
            $courseEnrollments = \Modules\Course\Models\CourseEnrollment::query()
                ->whereIn('user_id', $enrollments->pluck('student_id')->unique())
                ->whereIn('course_id', $allAssignments->pluck('lms_course_id')->filter()->unique())
                ->get(['user_id', 'course_id', 'entry_date'])->groupBy('user_id');
            $assignmentsByPeriodAndGroup = $allAssignments->groupBy(
                fn (InstitutionTeachingAssignment $assignment): string => "{$assignment->academic_period_id}:{$assignment->academic_group_id}",
            );
            $reportKeys = AcademicReport::query()
                ->where('institution_id', $institution->id)
                ->where(fn ($query) => $query->where('status', '!=', 'draft')->orWhere('revision', 1)
                    ->orWhereJsonLength('results', '>', 0))
                ->get(['academic_period_id', 'student_id'])
                ->mapWithKeys(fn (AcademicReport $report): array => ["{$report->academic_period_id}:{$report->student_id}" => true]);

            $compileTargets = $enrollments->map(function (InstitutionAcademicEnrollment $enrollment) use (
                $approvedMarks,
                $assignmentsByPeriodAndGroup,
                $reportKeys,
                $marks,
                $physicalExams,
                $courseEnrollments,
                $weightedPeriods,
            ): array {
                $key = "{$enrollment->academic_period_id}:{$enrollment->academic_group_id}";
                $allGroupAssignments = $assignmentsByPeriodAndGroup->get($key, collect());
                $approvedAssignmentIds = $allGroupAssignments
                    ->filter(function (InstitutionTeachingAssignment $assignment) use ($weightedPeriods, $physicalExams, $approvedMarks, $marks, $key, $enrollment): bool {
                        $codes = $weightedPeriods->get($enrollment->academic_period_id);
                        $papers = $physicalExams->get($assignment->id, collect());
                        if ($codes) {
                            $papers = $papers->whereIn('assessment_code', $codes);
                            if ($papers->count() !== count($codes)) {
                                return false;
                            }
                        }

                        return $marks->reportMarks($approvedMarks->get("{$key}:{$enrollment->student_id}:{$assignment->id}", collect()), $papers)->isNotEmpty();
                    })
                    ->pluck('id');
                $allGroupAssignments = $marks->recordedOrEnrolledAssignments($allGroupAssignments,
                    $allGroupAssignments->filter(fn ($assignment) => $approvedMarks->has("{$key}:{$enrollment->student_id}:{$assignment->id}"))->pluck('id'),
                    $marks->registeredCourseIds($enrollment, $courseEnrollments->get($enrollment->student_id, collect())));
                $groupAssignments = $marks->expectedAssignments($allGroupAssignments, $approvedAssignmentIds);
                $approvedCount = $groupAssignments->filter(
                    fn (InstitutionTeachingAssignment $assignment): bool => $approvedAssignmentIds->contains($assignment->id),
                )->count();

                return [
                    'student_id' => $enrollment->student_id,
                    'student_name' => $enrollment->student?->name ?? 'Unknown learner',
                    'academic_period_id' => $enrollment->academic_period_id,
                    'period_name' => $enrollment->period_name_snapshot,
                    'group_name' => $enrollment->group_name_snapshot,
                    'required_marks' => $groupAssignments->count(),
                    'approved_marks' => $approvedCount,
                    'missing_subjects' => $groupAssignments->reject(fn ($assignment) => $approvedAssignmentIds->contains($assignment->id))
                        ->pluck('learning_area')->values(),
                    'has_report' => $reportKeys->has("{$enrollment->academic_period_id}:{$enrollment->student_id}"),
                    'weighted' => $weightedPeriods->has($enrollment->academic_period_id),
                ];
            })->unique(fn (array $target): string => "{$target['academic_period_id']}:{$target['student_id']}")
                ->values();
        }

        return Inertia::render('dashboard/school-reports/index', [
            'institution' => [
                'name' => $institution->name,
                'academic_level' => $institution->academic_level,
            ],
            'permissions' => $permissions,
            'reportTemplate' => $canManageAcademics ? ReportCardTemplate::preview($institution, $institution->report_template) : null,
            'initialSheet' => [
                'assignment' => (string) $requestedSheet?->id,
                'exam' => (string) ($requestedSheet
                    ? $physicalExams->get($requestedSheet->id, collect())->firstWhere('id', $request->integer('sheet_exam'))?->id
                    : null),
            ],
            'assignments' => $assignments,
            'examAssignments' => $examAssignments->map(fn ($assignment) => [
                'id' => $assignment->id,
                'period_id' => $assignment->academic_period_id,
                'marksRestriction' => $assignment->academicPeriod->marksRestriction(),
                'label' => ($assignment->lmsCourse?->title ?? $assignment->learning_area)
                    ." · {$assignment->group_name_snapshot} · {$assignment->academicPeriod->name}",
                'teacher_id' => $assignment->teacher_user_id,
                'assessments' => $assignment->academicPeriod->grading_rules['weighted']['assessments'] ?? [],
                'physical_exams' => $physicalExams->get($assignment->id, collect())->map(fn ($exam) => [
                    ...$exam->only(['id', 'title', 'maximum_score', 'assessment_code', 'instructions']),
                    'scheduled_on' => $exam->scheduled_on?->toDateString(),
                ])->values(),
            ])->values(),
            'markSubmissions' => $submissionCards,
            'reviewQueue' => $reviewQueue->map($submissionCard)->values(),
            'compileTargets' => $compileTargets,
            'reports' => $reports,
            'reportFilters' => $filters,
            'analytics' => $canPreviewReports && filled($filters['period_id'] ?? null) ? $this->analytics($institution->id, (int) $filters['period_id']) : null,
            'schoolGradeBands' => $canManageAcademics
                ? ($institution->academicDefaults()['grades'] ?? ($institution->academic_level === 'primary' ? \App\Services\WeightedAcademicResults::primaryDefaults()['grades'] : []))
                : [],
            'gradingPeriods' => in_array('institution.academics.manage', $permissions, true)
                ? AcademicPeriod::where('institution_id', $institution->id)->latest('starts_on')
                    ->get(['id', 'name', 'level', 'grading_rules'])
                    ->map(fn (AcademicPeriod $period) => [
                        'id' => $period->id, 'name' => $period->name, 'level' => $period->level,
                        ...AcademicGradingScale::display($period->grading_rules ?? []),
                        'weighted' => $period->grading_rules['weighted'] ?? null,
                        'defaultWeighted' => \App\Services\WeightedAcademicResults::primaryDefaults(),
                    ])
                : [],
            'reportTotals' => $reportQuery->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'commentPeriods' => array_intersect(['reports.comments.leadership', 'reports.comments.academics'], $permissions)
                ? \App\Models\AcademicPeriod::where('institution_id', $institution->id)->latest('starts_on')
                    ->get(['id', 'name', 'report_comment_rules'])
                : [],
        ]);
    }

    private function analytics(int $institutionId, int $periodId): array
    {
        $reports = AcademicReport::where('institution_id', $institutionId)->where('academic_period_id', $periodId)
            ->whereNotNull('academic_summary')->get(['academic_summary', 'results', 'status']);
        $averages = $reports->pluck('academic_summary.average')->filter(fn ($value) => $value !== null);
        $subjects = $reports->flatMap(fn ($report) => $report->results);

        return [
            'average' => $averages->isEmpty() ? null : round($averages->avg(), 1), 'highest' => $averages->max(), 'lowest' => $averages->min(),
            'missing' => InstitutionAcademicMarkSubmission::where('institution_id', $institutionId)->where('academic_period_id', $periodId)
                ->where('assessment_state', 'pending')->count(),
            'published' => $reports->where('status', 'published')->count(), 'prepared' => $reports->count(),
            'gradeDistribution' => $subjects->pluck('grade')->filter()->countBy()->all(),
            'divisionDistribution' => $reports->pluck('academic_summary.division')->filter()->countBy()->all(),
            'subjects' => $subjects->whereNotNull('score')->groupBy('item')->map(fn ($rows) => round($rows->avg('score'), 1))->sortDesc()->all(),
        ];
    }

    public function saveGradingScale(Request $request, AcademicPeriod $period, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($period->institution_id === $institution->id, 404);
        if (! empty($institution->academic_defaults[$period->level]['grades'])) {
            throw \Illuminate\Validation\ValidationException::withMessages(['bands' => 'Use Report settings → School grading scale to change the grade bands.']);
        }
        $data = $request->validate([
            'maximum' => ['required', 'numeric', 'min:1', 'max:999999.99'],
            'bands' => ['required', 'array', 'min:1', 'max:20'],
            'bands.*.minimum' => ['required', 'numeric', 'between:0,100', 'distinct'],
            'bands.*.maximum' => ['required', 'integer', 'between:0,100'],
            'bands.*.grade' => ['required', 'string', 'max:12', 'distinct:ignore_case'],
        ]);
        $rangeBands = collect($data['bands'])->sortBy(fn ($band) => (float) $band['minimum'])->values();
        $next = 0;
        foreach ($rangeBands as $band) {
            if ((float) $band['minimum'] !== (float) $next || (int) $band['maximum'] < $next) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'bands' => 'Use whole-number ranges that start at 0 and have no gaps or overlap.',
                ]);
            }
            $next = (int) $band['maximum'] + 1;
        }
        if ($next !== 101) {
            throw \Illuminate\Validation\ValidationException::withMessages(['bands' => 'The last grading range must end at 100%.']);
        }
        $minimums = array_map('floatval', array_column($data['bands'], 'minimum'));
        if (count(array_unique($minimums)) !== count($minimums) || ! in_array(0.0, $minimums, true)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'bands' => 'Use unique minimums and include a band starting at 0%.',
            ]);
        }

        \DB::transaction(function () use ($period, $data): void {
            $locked = $period->newQuery()->lockForUpdate()->findOrFail($period->id);
            $locked->update(['grading_rules' => [
                ...($locked->grading_rules ?? []),
                'maximum_score' => (float) $data['maximum'],
                'scale' => $data['bands'],
            ]]);
        });

        return back()->with('success', 'Grading scale saved for new marks in this period.');
    }

    public function saveSchoolGradingScale(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $data = $request->validate([
            'bands' => ['required', 'array', 'min:1', 'max:20'],
            'bands.*.minimum' => ['required', 'integer', 'between:0,100'],
            'bands.*.maximum' => ['required', 'integer', 'between:0,100'],
            'bands.*.grade' => ['required', 'string', 'max:12', 'distinct:ignore_case'],
            'bands.*.points' => ['required', 'integer', 'between:1,99'],
            'bands.*.remark' => ['nullable', 'string', 'max:100'],
        ], [], [
            'bands.*.minimum' => 'From percentage', 'bands.*.maximum' => 'To percentage',
            'bands.*.grade' => 'grade', 'bands.*.points' => 'grade points',
        ]);
        $bands = collect($data['bands'])->sortBy('minimum')->values()->map(fn ($band) => [
            ...$band, 'remark' => $band['remark'] ?? '',
        ])->all();
        $next = 0;
        foreach ($bands as $band) {
            if ((int) $band['minimum'] !== $next || (int) $band['maximum'] < $next) {
                throw \Illuminate\Validation\ValidationException::withMessages(['bands' => "The next grade range must start at {$next}%. Use whole numbers with no gaps or overlap."]);
            }
            $next = (int) $band['maximum'] + 1;
        }
        if ($next !== 101) {
            throw \Illuminate\Validation\ValidationException::withMessages(['bands' => 'The last grade range must end at 100%.']);
        }

        $updated = DB::transaction(function () use ($institution, $bands): int {
            $school = Institution::query()->lockForUpdate()->findOrFail($institution->id);
            $level = $school->academic_level;
            if (! in_array($level, ['primary', 'secondary', 'tertiary'], true)) {
                throw \Illuminate\Validation\ValidationException::withMessages(['bands' => 'Choose the school level in System Settings first.']);
            }
            // Also validate the preset used for newly created primary terms.
            if ($level === 'primary') {
                AcademicGradingScale::withSchoolBands(['weighted' => \App\Services\WeightedAcademicResults::primaryDefaults()], $bands);
            }
            $periods = $school->academicPeriods()->where('level', $level)
                ->whereDate('ends_on', '>=', today(config('app.academic_timezone', 'Africa/Kampala'))->toDateString())
                ->orderBy('id')->lockForUpdate()->get();
            $updated = 0;
            foreach ($periods as $period) {
                if ($period->markSubmissions()->exists() || $period->reports()->exists()) {
                    continue;
                }
                $period->update(['grading_rules' => AcademicGradingScale::withSchoolBands($period->grading_rules ?? [], $bands)]);
                $updated++;
            }
            $school->forceFill(['academic_defaults' => [
                ...($school->academic_defaults ?? []), $level => [...$school->academicDefaults(), 'grades' => $bands],
            ]])->save();

            return $updated;
        });

        return back()->with('success', "School grading saved. Updated {$updated} open or upcoming periods without marks or reports. New periods inherit this scale.");
    }

    public function saveTemplate(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $data = $request->validate(ReportCardTemplate::rules());
        $assets = [];
        foreach (['logo', 'signature'] as $kind) {
            if ($request->hasFile($kind)) {
                $assets["{$kind}_path"] = $request->file($kind)->store("report-templates/{$institution->id}", 'local');
                if (! $assets["{$kind}_path"]) {
                    throw \Illuminate\Validation\ValidationException::withMessages([$kind => 'The image could not be saved. Try again.']);
                }
            } elseif ($request->boolean("remove_{$kind}")) {
                $assets["{$kind}_path"] = null;
            }
            if ($kind === 'logo' && array_key_exists('logo_path', $assets)) {
                $assets['logo_removed'] = $assets['logo_path'] === null;
            }
            unset($data[$kind], $data["remove_{$kind}"]);
        }
        foreach (['show_grade_key', 'show_teacher_comment', 'show_head_comment', 'show_online'] as $option) {
            $data[$option] = $request->boolean($option);
        }
        DB::transaction(function () use ($institution, $data, $assets): void {
            $locked = Institution::query()->lockForUpdate()->findOrFail($institution->id);
            $locked->update(['report_template' => array_replace($locked->report_template ?? [], $data, $assets)]);
        });

        return back()->with('success', 'Report card template saved.');
    }

    public function saveMarksheet(Request $request, AcademicMarkSubmissionService $marks): RedirectResponse
    {
        $data = $request->validate([
            'teaching_assignment_id' => ['required', 'integer'], 'physical_exam_id' => ['required', 'integer'],
            'submit_sheet' => ['required', 'boolean'], 'rows' => ['required', 'array', 'min:1', 'max:1000'],
            'rows.*.student_id' => ['required', 'integer', 'distinct'],
            'rows.*.score' => ['required', 'numeric', 'min:0', 'max:999999.99', 'decimal:0,2'],
        ]);
        $institutionId = DB::transaction(function () use ($request, $data, $marks): ?int {
            $drafts = collect();
            foreach (collect($data['rows'])->sortBy('student_id') as $row) {
                $draft = $marks->saveDraft($request->user(), (int) $data['teaching_assignment_id'], (int) $row['student_id'],
                    ['score' => $row['score']], (int) $data['physical_exam_id']);
                $drafts->push($draft);
            }
            if (! $data['submit_sheet']) {
                return null;
            }
            $eligible = $marks->eligibleLearners($drafts->first()->teachingAssignment)->pluck('id');
            $lockedStudents = InstitutionAcademicMarkSubmission::where('physical_exam_id', $data['physical_exam_id'])
                ->whereIn('status', ['submitted', 'approved'])->pluck('student_id');
            if ($eligible->diff($lockedStudents)->diff($drafts->pluck('student_id'))->isNotEmpty()) {
                throw \Illuminate\Validation\ValidationException::withMessages(['rows' => 'Enter a mark for each learner before submitting the sheet.']);
            }
            foreach ($drafts as $draft) {
                $marks->submit($draft->id, $request->user());
            }

            return $drafts->first()->institution_id;
        });
        if ($institutionId !== null) {
            app(NotificationAudienceService::class)->academicReviewRequested($institutionId, $request->user(), assignmentId: (int) $data['teaching_assignment_id']);
        }

        return back()->with('success', $data['submit_sheet'] ? 'Marksheet submitted for review.' : 'Marksheet saved as a draft.');
    }

    public function reviewMarksheet(Request $request, AcademicMarkSubmissionService $marks): RedirectResponse
    {
        $data = $request->validate([
            'marks' => ['required', 'array', 'min:1', 'max:1000'],
            'marks.*' => ['required', 'integer', 'distinct'],
        ]);
        DB::transaction(function () use ($request, $data, $marks): void {
            foreach (collect($data['marks'])->sort() as $id) {
                $marks->review((int) $id, $request->user(), true, null);
            }
        });

        return back()->with('success', 'Selected marks approved.');
    }

    public function saveCommentRules(Request $request, \App\Models\AcademicPeriod $period, string $section, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->commentInstitution($request, $section, $access);
        abort_unless($period->institution_id === $institution->id, 404);
        $data = $request->validate([
            'rules' => ['present', 'array', 'max:10'],
            'rules.*.minimum' => ['required', 'integer', 'between:0,100', 'distinct'],
            'rules.*.comment' => ['required', 'string', 'max:1000'],
        ]);

        \DB::transaction(function () use ($period, $section, $data): void {
            $locked = $period->newQuery()->lockForUpdate()->findOrFail($period->id);
            $rules = $locked->report_comment_rules ?? [];
            $rules[$section] = $data['rules'];
            $locked->report_comment_rules = $rules;
            $locked->save();
        });
        return back()->with('success', 'Report comment ranges saved.');
    }

    public function saveComment(Request $request, AcademicReport $report, string $section, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->commentInstitution($request, $section, $access);
        abort_unless($report->institution_id === $institution->id, 404);
        $data = $request->validate(['comment' => ['nullable', 'string', 'max:1000']]);
        \DB::transaction(function () use ($report, $section, $data): void {
            $locked = $report->newQuery()->lockForUpdate()->findOrFail($report->id);
            abort_if($locked->status === 'published', 409, 'This report is already published.');
            $comments = $locked->staff_comments ?? [];
            if (filled($data['comment'] ?? null)) {
                $comments[$section] = $data['comment'];
            } else {
                unset($comments[$section]);
            }
            $locked->update(['staff_comments' => $comments]);
        });
        return back()->with('success', 'Learner report comment saved.');
    }

    private function commentInstitution(Request $request, string $section, InstitutionRoleAccess $access): Institution
    {
        abort_unless(in_array($section, ['leadership', 'academics'], true), 404);
        $institution = $this->currentInstitution($request, $access);
        abort_unless($access->hasPermission($request->user(), 'reports.comments.'.$section, $institution, $request), 403);

        return $institution;
    }

    public function store(
        Request $request,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
    ): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => [
                'required',
                'integer',
                Rule::unique('academic_reports', 'academic_period_id')
                    ->where('student_id', (int) $request->input('student_id')),
            ],
            'summary' => ['nullable', 'string', 'max:2000'],
            'results' => ['required', 'array', 'min:1', 'max:30'],
            'results.*.item' => ['required', 'string', 'max:80'],
            'results.*.score' => ['nullable', 'numeric', 'min:0'],
            'results.*.grade' => ['nullable', 'string', 'max:12'],
            'results.*.comment' => ['nullable', 'string', 'max:500'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);
        abort_unless($access->hasPermission($actor, 'institution.academics.manage', $institution, $request), 403);

        $student = User::students()->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($data['academic_period_id']);

        $reports->createReport(
            $student,
            $period,
            $request->user(),
            $data['results'],
            $data['summary'] ?? null,
        );

        return back()->with('success', 'Academic report saved as a draft.');
    }

    public function storeMarkSubmission(
        Request $request,
        AcademicMarkSubmissionService $marks,
    ): RedirectResponse {
        $data = $request->validate([
            'teaching_assignment_id' => ['required', 'integer'],
            'student_id' => ['required', 'integer'],
            'physical_exam_id' => ['nullable', 'integer', 'min:1'],
            'score' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'grade' => ['nullable', 'string', 'max:12'],
            'comment' => ['nullable', 'string', 'max:500'],
        ]);

        $teacher = $request->user();
        abort_unless($teacher instanceof User, 401);
        $marks->saveDraft(
            $teacher,
            (int) $data['teaching_assignment_id'],
            (int) $data['student_id'],
            [
                'score' => $data['score'] ?? null,
                'grade' => $data['grade'] ?? null,
                'comment' => $data['comment'] ?? null,
            ],
            isset($data['physical_exam_id']) ? (int) $data['physical_exam_id'] : null,
        );

        return back()->with('success', 'Mark saved as a draft.');
    }

    public function storePhysicalExam(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($access->hasPermission($actor, 'reports.submit', $institution, $request), 403);
        $data = $request->validate([
            'exam_assignment_id' => ['required', 'integer'],
            'assessment_code' => ['nullable', 'alpha_dash:ascii', 'max:20'],
            'exam_title' => ['required_without:assessment_code', 'nullable', 'string', 'max:150'],
            'exam_maximum' => ['required_without:assessment_code', 'nullable', 'numeric', 'min:1', 'max:999999.99', 'decimal:0,2'],
            'exam_date' => ['nullable', 'date_format:Y-m-d'],
            'exam_instructions' => ['nullable', 'string', 'max:2000'],
        ]);

        $exam = DB::transaction(function () use ($institution, $actor, $data): InstitutionPhysicalExam {
            abort_unless(InstitutionTeachingAssignment::where('institution_id', $institution->id)
                ->where('teacher_user_id', $actor->id)->where('is_active', true)
                ->whereKey($data['exam_assignment_id'])->exists(), 403);
            AcademicPeriod::query()->where('institution_id', $institution->id)
                ->whereHas('teachingAssignments', fn ($query) => $query->whereKey($data['exam_assignment_id'])->where('is_active', true)
                    ->where('teacher_user_id', $actor->id))
                ->lockForUpdate()->firstOrFail()->requireMarksEntry();
            $assignment = InstitutionTeachingAssignment::query()->where('institution_id', $institution->id)
                ->where('is_active', true)->where('teacher_user_id', $actor->id)
                ->with('academicPeriod')->lockForUpdate()->findOrFail($data['exam_assignment_id']);
            if (! empty($data['assessment_code'])) {
                $assessment = collect($assignment->academicPeriod->grading_rules['weighted']['assessments'] ?? [])
                    ->firstWhere('code', $data['assessment_code']);
                if (! $assessment) {
                    throw \Illuminate\Validation\ValidationException::withMessages(['assessment_code' => 'Choose an assessment configured for this term.']);
                }
                $exam = InstitutionPhysicalExam::query()->firstOrCreate([
                    'teaching_assignment_id' => $assignment->id, 'assessment_code' => $assessment['code'],
                ], [
                    'institution_id' => $institution->id, 'created_by' => $actor->id,
                    'title' => $assessment['code'], 'maximum_score' => $assessment['maximum'],
                ]);
                $exam->update([
                    'scheduled_on' => $data['exam_date'] ?? $exam->scheduled_on,
                    'instructions' => $data['exam_instructions'] ?? $exam->instructions,
                ]);

                return $exam;
            }
            if (AcademicGradingScale::display($assignment->academicPeriod->grading_rules ?? [])['bands'] === []) {
                throw \Illuminate\Validation\ValidationException::withMessages(['exam_assignment_id' => 'An administrator must save the period’s grading scale before you create a physical exam.']);
            }
            $existing = InstitutionPhysicalExam::query()->where('institution_id', $institution->id)
                ->where('teaching_assignment_id', $assignment->id)->where('title', $data['exam_title']);
            if ($existing->exists()) {
                throw \Illuminate\Validation\ValidationException::withMessages(['exam_title' => 'This class and subject already have an exam with this name.']);
            }
            return InstitutionPhysicalExam::query()->create([
                'institution_id' => $institution->id,
                'teaching_assignment_id' => $assignment->id,
                'created_by' => $actor->id,
                'title' => $data['exam_title'],
                'maximum_score' => $data['exam_maximum'],
                'scheduled_on' => $data['exam_date'] ?? null,
                'instructions' => $data['exam_instructions'] ?? null,
            ]);
        });

        $destination = route('school-academics.reports.index', [
            'sheet_assignment' => $exam->teaching_assignment_id, 'sheet_exam' => $exam->id,
        ]);

        return redirect()->to($destination.($exam->assessment_code ? '#weighted-marks' : '#physical-mark-entry'))
            ->with('success', 'Physical exam created. Eligible learners can now see it under Exams.');
    }

    public function updatePhysicalExam(Request $request, InstitutionPhysicalExam $exam, InstitutionRoleAccess $access): RedirectResponse
    {
        $data = $request->validate([
            'exam_date' => ['present', 'nullable', 'date_format:Y-m-d'],
            'exam_instructions' => ['present', 'nullable', 'string', 'max:2000'],
            'exam_title' => ['sometimes', 'required', 'string', 'max:150'],
            'exam_maximum' => ['sometimes', 'required', 'numeric', 'min:1', 'max:999999.99', 'decimal:0,2'],
        ]);
        $institution = $this->currentInstitution($request, $access);

        DB::transaction(function () use ($request, $exam, $institution, $access, $data): void {
            $locked = $this->lockEditableExam($request, $exam, $institution, $access);
            $changes = ['scheduled_on' => $data['exam_date'], 'instructions' => $data['exam_instructions']];
            $titleChanged = isset($data['exam_title']) && $data['exam_title'] !== $locked->title;
            $maximumChanged = isset($data['exam_maximum']) && (float) $data['exam_maximum'] !== (float) $locked->maximum_score;
            if ($titleChanged || $maximumChanged) {
                if ($locked->assessment_code || $this->examHasMarks($locked)) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'exam_maximum' => 'The assessment title and maximum come from the term policy, or have already been used for marks. You can still edit the date and instructions.',
                    ]);
                }
                if ($titleChanged && InstitutionPhysicalExam::query()->where('teaching_assignment_id', $locked->teaching_assignment_id)
                    ->where('title', $data['exam_title'])->whereKeyNot($locked->id)->exists()) {
                    throw \Illuminate\Validation\ValidationException::withMessages(['exam_title' => 'This subject already has an exam with that name.']);
                }
                $changes += ['title' => $data['exam_title'] ?? $locked->title, 'maximum_score' => $data['exam_maximum'] ?? $locked->maximum_score];
            }
            $locked->update($changes);
        });

        return back()->with('success', 'Physical exam updated.');
    }

    public function deletePhysicalExam(Request $request, InstitutionPhysicalExam $exam, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        DB::transaction(function () use ($request, $exam, $institution, $access): void {
            $locked = $this->lockEditableExam($request, $exam, $institution, $access);
            if ($this->examHasMarks($locked)) {
                throw \Illuminate\Validation\ValidationException::withMessages(['exam' => 'This exam has saved marks and cannot be deleted.']);
            }
            $locked->delete();
        });

        return back()->with('success', 'Unused physical exam deleted.');
    }

    private function lockEditableExam(Request $request, InstitutionPhysicalExam $exam, Institution $institution, InstitutionRoleAccess $access): InstitutionPhysicalExam
    {
        abort_unless($exam->institution_id === $institution->id, 404);
        $assignment = $exam->teachingAssignment;
        $canManage = $access->hasPermission($request->user(), 'institution.academics.manage', $institution, $request);
        abort_unless($canManage || ($assignment->is_active && $assignment->teacher_user_id === $request->user()->id), 403);
        AcademicPeriod::query()->lockForUpdate()->findOrFail($assignment->academic_period_id)->requireMarksEntry();
        InstitutionTeachingAssignment::query()->whereKey($assignment->id)->when(! $canManage, fn ($query) => $query->where('is_active', true)
            ->where('teacher_user_id', $request->user()->id))->lockForUpdate()->firstOrFail();

        return InstitutionPhysicalExam::query()->lockForUpdate()->findOrFail($exam->id);
    }

    private function examHasMarks(InstitutionPhysicalExam $exam): bool
    {
        return $exam->markSubmissions()->exists();
    }

    public function submitMark(
        Request $request,
        InstitutionAcademicMarkSubmission $submission,
        AcademicMarkSubmissionService $marks,
    ): RedirectResponse {
        $teacher = $request->user();
        abort_unless($teacher instanceof User, 401);
        $submitted = $marks->submit($submission->id, $teacher);
        app(NotificationAudienceService::class)->academicReviewRequested($submitted->institution_id, $teacher, assignmentId: $submitted->teaching_assignment_id);

        return back()->with('success', 'Mark submitted for academic moderation.');
    }

    public function reviewMark(
        Request $request,
        InstitutionAcademicMarkSubmission $submission,
        AcademicMarkSubmissionService $marks,
    ): RedirectResponse {
        $data = $request->validate([
            'decision' => ['required', Rule::in(['approve', 'return'])],
            'review_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $reviewer = $request->user();
        abort_unless($reviewer instanceof User, 401);
        $marks->review(
            $submission->id,
            $reviewer,
            $data['decision'] === 'approve',
            $data['review_note'] ?? null,
        );

        return back()->with(
            'success',
            $data['decision'] === 'approve' ? 'Academic mark approved.' : 'Academic mark returned for correction.',
        );
    }

    public function compileReport(
        Request $request,
        AcademicMarkSubmissionService $marks,
    ): RedirectResponse {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
        ]);

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);
        $report = $marks->compileReport((int) $data['student_id'], (int) $data['academic_period_id'], $actor);

        return back()->with('success', "Approved marks compiled into report #{$report->id}. The report still requires its separate publication workflow.");
    }

    public function submit(
        Request $request,
        AcademicReport $report,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
    ): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);
        $report = AcademicReport::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($report->id);
        abort_unless(
            $report->submitted_by === $actor->id
                || $access->hasPermission($actor, 'institution.academics.manage', $institution, $request),
            403,
        );

        $reports->submit($report->id, $actor);
        app(NotificationAudienceService::class)->academicReviewRequested($institution->id, $actor, reportCard: true);

        return back()->with('success', 'Academic report submitted for approval.');
    }

    public function publishReadyReports(Request $request, InstitutionRoleAccess $access, AcademicMarkSubmissionService $marks, AcademicReportAccessService $reports): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($access->hasPermission($actor, 'reports.approve', $institution, $request), 403);
        $data = $request->validate([
            'learners' => ['required', 'array', 'min:1', 'max:100'],
            'learners.*.student_id' => ['required', 'integer'],
            'learners.*.academic_period_id' => ['required', 'integer'],
            'prepare_only' => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use ($data, $marks, $reports, $actor): void {
            $learners = collect($data['learners'])->unique(fn ($row) => $row['student_id'].':'.$row['academic_period_id'])
                ->sortBy(['academic_period_id', 'student_id']);
            foreach ($learners as $learner) {
                $report = $marks->compileReport((int) $learner['student_id'], (int) $learner['academic_period_id'], $actor);
                if ($data['prepare_only'] ?? false) {
                    continue;
                }
                if (isset($report->grading_rules_snapshot['weighted'])) {
                    throw \Illuminate\Validation\ValidationException::withMessages(['learners' => 'Prepare weighted report drafts and review them before publication.']);
                }
                $reports->submit($report->id, $actor);
                $reports->approve($report->id, $actor);
                $reports->publish($report->id, $actor);
            }
        });

        return back()->with('success', ($data['prepare_only'] ?? false) ? 'Report drafts prepared and rankings refreshed.' : 'Approved report cards published. Student access follows the fee-clearance rules.');
    }

    public function approveAndPublish(
        Request $request,
        AcademicReport $report,
        InstitutionRoleAccess $access,
        AcademicReportAccessService $reports,
    ): RedirectResponse {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($report->institution_id === $institution->id, 404);
        $actor = $request->user();
        DB::transaction(function () use ($actor, $report, $reports): void {
            $locked = AcademicReport::where('institution_id', $report->institution_id)
                ->lockForUpdate()->findOrFail($report->id);
            if ($locked->status === 'submitted' && isset($locked->grading_rules_snapshot['weighted'])) {
                $reports->reviewReport($locked->id, $actor);
            }
            $reports->approve($locked->id, $actor);
            $reports->publish($locked->id, $actor);
        });

        return back()->with('success', 'Report approved and published. Student access follows the school fee policy.');
    }

    public function approve(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->approve($report->id, request()->user());

        return back()->with('success', 'Academic report approved.');
    }

    public function reviewReport(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->reviewReport($report->id, request()->user());

        return back()->with('success', 'Report reviewed and ready for approval.');
    }

    public function reviseReport(Request $request, AcademicReport $report, InstitutionRoleAccess $access, \App\Services\ReportVerificationService $verification): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($report->institution_id === $institution->id, 404);
        abort_unless($access->hasPermission($request->user(), 'reports.approve', $institution, $request), 403);
        $data = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:500'], 'action' => ['required', Rule::in(['reopen', 'revoke'])],
        ]);
        DB::transaction(function () use ($request, $report, $data, $verification): void {
            $locked = AcademicReport::query()->lockForUpdate()->findOrFail($report->id);
            abort_unless($locked->status === 'published', 409);
            $version = $locked->versions()->where('revision', $locked->revision)->first() ?? $verification->issue($locked);
            if ($data['action'] === 'revoke') {
                $version->update(['status' => 'revoked']);
                $locked->update(['status' => 'revoked']);
            } else {
                if (! $locked->markSubmissions()->exists()) {
                    throw \Illuminate\Validation\ValidationException::withMessages(['reason' => 'Only reports compiled from marks can be reopened for correction.']);
                }
                $version->update(['status' => 'superseded']);
                $locked->markSubmissions()->update(['academic_report_id' => null, 'status' => 'rejected', 'review_note' => $data['reason']]);
                $locked->update(['revision' => $locked->revision + 1, 'status' => 'draft', 'results' => [], 'academic_summary' => null,
                    'submitted_at' => null, 'reviewed_at' => null, 'approved_at' => null, 'published_at' => null,
                    'submitted_by' => $request->user()->id, 'reviewed_by' => null, 'approved_by' => null, 'published_by' => null,
                    'staff_comments' => null, 'template_snapshot' => null]);
            }
            \App\Models\InstitutionAuditLog::create(['institution_id' => $locked->institution_id, 'actor_user_id' => $request->user()->id,
                'subject_user_id' => $locked->student_id, 'action' => 'report.'.$data['action'],
                'details' => ['report_id' => $locked->id, 'version' => $version->revision, 'reason' => $data['reason']], 'created_at' => now()]);
        });

        return back()->with('success', $data['action'] === 'revoke' ? 'Published report revoked.' : 'Report reopened. Corrected marks must be reviewed and published again.');
    }

    public function publish(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->publish($report->id, request()->user());

        return back()->with('success', 'Academic report published to the student portal.');
    }

    public function decideAccessRequest(
        Request $request,
        ReportAccessRequest $accessRequest,
        AcademicReportAccessService $reports,
    ): RedirectResponse {
        $data = $request->validate([
            'decision' => ['required', Rule::in(['approve', 'deny'])],
            'decision_reason' => ['nullable', 'string', 'max:1000'],
            'expires_at' => ['required_if:decision,approve', 'nullable', 'date', 'after:now'],
        ]);

        $reports->decideAccessRequest(
            $accessRequest->id,
            $request->user(),
            $data['decision'] === 'approve',
            $data['decision_reason'] ?? null,
            $data['expires_at'] ?? null,
        );

        return back()->with(
            'success',
            $data['decision'] === 'approve'
                ? 'Temporary report access granted until the selected expiry.'
                : 'Temporary report access request declined.',
        );
    }

    private function currentInstitution(Request $request, InstitutionRoleAccess $access): Institution
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $membership = $access->currentMembership($user, $request);
        abort_unless($membership instanceof InstitutionMembership && $membership->institution, 403);

        return $membership->institution;
    }
}
