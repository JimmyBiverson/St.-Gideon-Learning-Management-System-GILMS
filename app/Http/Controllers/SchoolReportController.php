<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionOnlineExamMapping;
use App\Models\InstitutionTeachingAssignment;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Models\User;
use App\Services\AcademicMarkSubmissionService;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionOnlineExamMappingService;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Exam\Models\Exam;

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
        $canManageAcademics = in_array('institution.academics.manage', $permissions, true);

        $activeAssignments = InstitutionTeachingAssignment::query()
            ->where('institution_id', $institution->id)
            ->where('is_active', true)
            ->with(['academicGroup:id,name,group_type', 'academicPeriod:id,name,level'])
            ->orderBy('period_name_snapshot')
            ->orderBy('group_name_snapshot')
            ->orderBy('learning_area')
            ->get();

        $entryAssignments = in_array('reports.submit', $permissions, true)
            ? $activeAssignments->where('teacher_user_id', $actor->id)->values()
            : collect();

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
            ]);

        if (! $canReviewMarks) {
            $submissionQuery->where('submitted_by', $actor->id);
        }

        $markSubmissions = $submissionQuery->latest('id')->limit(500)->get();
        $submissionCards = $markSubmissions->map(fn (InstitutionAcademicMarkSubmission $submission): array => [
            'id' => $submission->id,
            'score' => $submission->score,
            'grade' => $submission->grade,
            'comment' => $submission->comment,
            'status' => $submission->status,
            'review_note' => $submission->review_note,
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
        ])->values();
        $submissionsByAssignmentAndStudent = $submissionCards->keyBy(
            fn (array $submission): string => "{$submission['teaching_assignment_id']}:{$submission['student_id']}",
        );
        $enrollmentsByPeriodAndGroup = $enrollments->groupBy(
            fn (InstitutionAcademicEnrollment $enrollment): string => "{$enrollment->academic_period_id}:{$enrollment->academic_group_id}",
        );

        $assignments = $entryAssignments->map(function (InstitutionTeachingAssignment $assignment) use (
            $enrollmentsByPeriodAndGroup,
            $submissionsByAssignmentAndStudent,
        ): array {
            $key = "{$assignment->academic_period_id}:{$assignment->academic_group_id}";
            $learners = $enrollmentsByPeriodAndGroup->get($key, collect())
                ->map(function (InstitutionAcademicEnrollment $enrollment) use ($assignment, $submissionsByAssignmentAndStudent): array {
                    $submission = $submissionsByAssignmentAndStudent->get("{$assignment->id}:{$enrollment->student_id}");

                    return [
                        'id' => $enrollment->student->id,
                        'name' => $enrollment->student->name,
                        'email' => $enrollment->student->email,
                        'submission' => $submission,
                    ];
                })
                ->values();

            return [
                'id' => $assignment->id,
                'learning_area' => $assignment->learning_area,
                'course_code' => $assignment->course_code,
                'group_name' => $assignment->group_name_snapshot,
                'period_name' => $assignment->period_name_snapshot,
                'level' => $assignment->level_snapshot,
                'learners' => $learners,
            ];
        })->values();

        $compileTargets = collect();
        $reports = AcademicReport::query()
            ->where('institution_id', $institution->id)
            ->with(['student:id,name,email', 'academicPeriod:id,name'])
            ->latest('id')
            ->limit(100)
            ->get();
        $onlineExamMappings = collect();
        $academicPeriods = collect();
        $academicGroups = collect();
        $onlineExams = collect();

        if ($canManageAcademics) {
            $onlineExamMappings = InstitutionOnlineExamMapping::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->with(['academicPeriod:id,name', 'academicGroup:id,name', 'exam:id,title'])
                ->orderByDesc('id')
                ->get()
                ->map(fn (InstitutionOnlineExamMapping $mapping): array => [
                    'id' => $mapping->id,
                    'academic_period_id' => $mapping->academic_period_id,
                    'academic_period_name' => $mapping->academicPeriod?->name,
                    'academic_group_id' => $mapping->academic_group_id,
                    'academic_group_name' => $mapping->academicGroup?->name,
                    'exam_id' => $mapping->exam_id,
                    'exam_title' => $mapping->exam_title_snapshot,
                    'learning_area' => $mapping->learning_area_snapshot,
                    'total_marks' => $mapping->total_marks_snapshot,
                ])
                ->values();
            $academicPeriods = AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->orderByDesc('starts_on')
                ->get(['id', 'name', 'level']);
            $academicGroups = InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->whereDoesntHave('children', fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('is_active', true))
                ->orderBy('name')
                ->get(['id', 'name', 'level_snapshot']);
            $onlineExams = Exam::query()
                ->published()
                ->orderBy('title')
                ->get(['id', 'title', 'total_marks']);
        }

        if ($canCompileReports) {
            $approvedMarks = InstitutionAcademicMarkSubmission::query()
                ->where('institution_id', $institution->id)
                ->where('status', 'approved')
                ->whereNull('academic_report_id')
                ->get(['academic_period_id', 'academic_group_id', 'student_id', 'teaching_assignment_id'])
                ->keyBy(fn (InstitutionAcademicMarkSubmission $submission): string => "{$submission->academic_period_id}:{$submission->academic_group_id}:{$submission->student_id}:{$submission->teaching_assignment_id}");
            $allAssignments = InstitutionTeachingAssignment::query()
                ->where('institution_id', $institution->id)
                ->get();
            $assignmentsByPeriodAndGroup = $allAssignments->groupBy(
                fn (InstitutionTeachingAssignment $assignment): string => "{$assignment->academic_period_id}:{$assignment->academic_group_id}",
            );
            $onlineExamsByPeriodAndGroup = InstitutionOnlineExamMapping::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->get(['academic_period_id', 'academic_group_id'])
                ->groupBy(fn (InstitutionOnlineExamMapping $mapping): string => "{$mapping->academic_period_id}:{$mapping->academic_group_id}")
                ->map(fn ($mappings): int => $mappings->count());
            $reportKeys = AcademicReport::query()
                ->where('institution_id', $institution->id)
                ->get(['academic_period_id', 'student_id'])
                ->mapWithKeys(fn (AcademicReport $report): array => ["{$report->academic_period_id}:{$report->student_id}" => true]);

            $compileTargets = $enrollments->map(function (InstitutionAcademicEnrollment $enrollment) use (
                $approvedMarks,
                $assignmentsByPeriodAndGroup,
                $onlineExamsByPeriodAndGroup,
                $reportKeys,
                $marks,
            ): array {
                $key = "{$enrollment->academic_period_id}:{$enrollment->academic_group_id}";
                $allGroupAssignments = $assignmentsByPeriodAndGroup->get($key, collect());
                $mappedOnlineExams = $onlineExamsByPeriodAndGroup->get($key, 0);
                $approvedAssignmentIds = $allGroupAssignments
                    ->filter(fn (InstitutionTeachingAssignment $assignment): bool => $approvedMarks->has("{$enrollment->academic_period_id}:{$enrollment->academic_group_id}:{$enrollment->student_id}:{$assignment->id}"))
                    ->pluck('id');
                $groupAssignments = $marks->expectedAssignments($allGroupAssignments, $approvedAssignmentIds);
                $approvedCount = $groupAssignments->filter(
                    fn (InstitutionTeachingAssignment $assignment): bool => $approvedMarks->has("{$enrollment->academic_period_id}:{$enrollment->academic_group_id}:{$enrollment->student_id}:{$assignment->id}"),
                )->count();

                return [
                    'student_id' => $enrollment->student_id,
                    'student_name' => $enrollment->student?->name ?? 'Unknown learner',
                    'academic_period_id' => $enrollment->academic_period_id,
                    'period_name' => $enrollment->period_name_snapshot,
                    'group_name' => $enrollment->group_name_snapshot,
                    'required_marks' => $groupAssignments->count(),
                    'approved_marks' => $approvedCount,
                    'mapped_online_exams' => $mappedOnlineExams,
                    'has_report' => $reportKeys->has("{$enrollment->academic_period_id}:{$enrollment->student_id}"),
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
            'assignments' => $assignments,
            'markSubmissions' => $submissionCards,
            'reviewQueue' => $canReviewMarks
                ? $submissionCards->where('status', 'submitted')->values()
                : collect(),
            'compileTargets' => $compileTargets,
            'reports' => $reports,
            'onlineExamMappings' => $onlineExamMappings,
            'academicPeriods' => $academicPeriods,
            'academicGroups' => $academicGroups,
            'onlineExams' => $onlineExams,
        ]);
    }

    public function storeOnlineExamMapping(
        Request $request,
        InstitutionRoleAccess $access,
        InstitutionOnlineExamMappingService $mappings,
    ): RedirectResponse {
        $data = $request->validate([
            'academic_period_id' => ['required', 'integer'],
            'academic_group_id' => ['required', 'integer'],
            'exam_id' => ['required', 'integer'],
            'learning_area' => ['required', 'string', 'max:100'],
        ]);
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        $mapping = $mappings->create(
            $institution,
            $actor,
            (int) $data['academic_period_id'],
            (int) $data['academic_group_id'],
            (int) $data['exam_id'],
            $data['learning_area'],
        );

        return back()->with('success', "{$mapping->exam_title_snapshot} is mapped to the selected group and period.");
    }

    public function deactivateOnlineExamMapping(
        Request $request,
        int $mappingId,
        InstitutionRoleAccess $access,
        InstitutionOnlineExamMappingService $mappings,
    ): RedirectResponse {
        $institution = $this->currentInstitution($request, $access);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);
        $mappings->deactivate($institution, $actor, $mappingId);

        return back()->with('success', 'Online exam mapping deactivated. Existing report snapshots are unchanged.');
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
        );

        return back()->with('success', 'Mark saved as a draft.');
    }

    public function submitMark(
        Request $request,
        InstitutionAcademicMarkSubmission $submission,
        AcademicMarkSubmissionService $marks,
    ): RedirectResponse {
        $teacher = $request->user();
        abort_unless($teacher instanceof User, 401);
        $marks->submit($submission->id, $teacher);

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

        return back()->with('success', "Physical marks and mapped online exam results compiled into report #{$report->id}. It still requires its separate publication workflow.");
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

        $reports->submit($report->id, request()->user());

        return back()->with('success', 'Academic report submitted for approval.');
    }

    public function approve(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->approve($report->id, request()->user());

        return back()->with('success', 'Academic report approved.');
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
