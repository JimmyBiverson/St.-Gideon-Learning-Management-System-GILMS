<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateStudentProfileRequest;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\OnlineExamAccessService;
use App\Services\SchoolFeeLedgerService;
use App\Services\StudentService;
use App\Services\InstitutionRoleAccess;
use App\Services\AcademicSubjectCatalog;
use App\Models\InstitutionPhysicalExam;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Modules\Course\Services\CourseEnrollmentService;
use Modules\Course\Services\CoursePlayerService;
use Modules\Course\Services\ZoomLiveService;
use Modules\Exam\Services\ExamAttemptService;
use Modules\Exam\Services\ExamEnrollmentService;

class StudentController extends Controller
{
    public function __construct(
        protected StudentService $studentService,
        protected ZoomLiveService $zoomLiveService,
        protected CoursePlayerService $coursePlayerService,
        protected CourseEnrollmentService $enrollmentService,
        protected ExamEnrollmentService $examEnrollment,
        protected ExamAttemptService $examAttempt,
        protected SchoolFeeLedgerService $schoolFeeLedger,
        protected AcademicReportAccessService $academicReports,
        protected OnlineExamAccessService $onlineExamAccess,
    ) {}

    /**
     * Display the student profile page.
     */
    public function index(Request $request, string $tab, InstitutionRoleAccess $institutionAccess, AcademicSubjectCatalog $catalog)
    {
        $props = $this->studentService->getStudentData($tab);
        if ($request->user()->role === 'student' && in_array($tab, ['exams', 'courses'], true)) {
            $membership = $institutionAccess->currentMembership($request->user(), $request);
            if ($tab === 'courses' && $membership?->institution?->academic_level) {
                $props['primaryCatalog'] = $catalog->dashboard($membership);
                $props['physicalExams'] = $this->physicalExams($request, $membership->institution_id);
                $props['learnerToday'] = today(config('app.academic_timezone', 'Africa/Kampala'))->toDateString();
                $periodId = $props['primaryCatalog']['period']['id'] ?? null;
                if ($periodId) {
                    $totals = $this->schoolFeeLedger->statement($request->user(), $periodId)['totals'];
                    $props['learnerBalance'] = [
                        'id' => $periodId,
                        'period' => $props['primaryCatalog']['period']['name'],
                        'balance' => $totals['balance_ugx'],
                        'charged' => $totals['charged_ugx'],
                    ];
                }

                $latest = $this->academicReports->publishedReportsFor($request->user())->first();
                if ($latest) {
                    $decision = $this->academicReports->accessDecision($request->user(), $latest->academic_period_id);
                    $props['latestReport'] = [
                        'id' => $latest->id,
                        'name' => $latest->period_name_snapshot,
                        'available' => $decision['accessible'],
                    ];
                }
            }
            if ($tab === 'exams') {
                $props['physicalExams'] = $membership ? $this->physicalExams($request, $membership->institution_id) : [];
            }
        }

        if ($tab === 'fees') {
            $props['feeStatement'] = $this->schoolFeeLedger->statement(
                $request->user(),
                $request->integer('period_id') ?: null,
            );
        }

        if ($tab === 'reports') {
            $props['academicReports'] = $this->academicReports
                ->publishedReportsFor($request->user())
                ->map(fn ($report): array => [
                    'id' => $report->id,
                    'period_name' => $report->period_name_snapshot,
                    'level' => $report->level_snapshot,
                    'published_at' => $report->published_at?->toIso8601String(),
                    'access' => $access = $this->academicReports->accessDecision(
                        $request->user(),
                        $report->academic_period_id,
                    ),
                    'summary' => $access['accessible'] ? $report->summary : null,
                ])
                ->values();
        }

        return Inertia::render('student/index', [
            ...$props,
            'tab' => $tab,
            'status' => $request->session()->get('status'),
        ]);
    }

    public function savePrimaryStage(Request $request, InstitutionRoleAccess $access)
    {
        $membership = $access->currentMembership($request->user(), $request);
        abort_unless($membership?->institution?->academic_level === 'primary', 403);
        $data = $request->validate(['stage' => ['required', \Illuminate\Validation\Rule::in(array_keys(AcademicSubjectCatalog::STAGES))]]);
        $membership->forceFill(['primary_stage' => $data['stage']])->save();

        return back()->with('success', 'Primary stage saved.');
    }

    private function physicalExams(Request $request, int $institutionId): array
    {
        $user = $request->user();
        $placements = $user->academicEnrollments()->where('institution_id', $institutionId)
            ->with('subjects:courses.id')->get()->keyBy('academic_period_id');
        $legacy = $user->enrollments()->get(['course_id', 'entry_date']);
        $courses = $legacy->pluck('course_id')->merge($placements->flatMap(fn ($placement) => $placement->subjects->pluck('id')))->unique();
        $reports = $this->academicReports->publishedReportsFor($user)->keyBy('academic_period_id');

        return InstitutionPhysicalExam::query()->where('institution_id', $institutionId)
            ->whereHas('teachingAssignment', fn ($query) => $query->where(function ($assignment) use ($courses, $placements): void {
                $assignment->whereIn('lms_course_id', $courses)->orWhere(fn ($offline) => $offline->whereNull('lms_course_id')
                    ->whereIn('academic_period_id', $placements->keys())->whereIn('academic_group_id', $placements->pluck('academic_group_id')));
            }))
            ->with(['teachingAssignment.lmsCourse:id,title', 'teachingAssignment.academicPeriod:id,name,starts_on,ends_on'])->latest('id')->get()
            ->filter(function ($exam) use ($placements, $legacy): bool {
                $assignment = $exam->teachingAssignment;
                $placement = $placements->get($assignment->academic_period_id);
                if ($placement && ($placement->status !== 'active' || (int) $placement->academic_group_id !== (int) $assignment->academic_group_id)) {
                    return false;
                }
                if (! $assignment->lms_course_id) {
                    return $placement !== null;
                }
                if ($placement?->subjects->contains('id', $assignment->lms_course_id)) {
                    return true;
                }

                $period = $assignment->academicPeriod;

                return $legacy->where('course_id', $assignment->lms_course_id)->contains(function ($entry) use ($period): bool {
                    $date = substr((string) $entry->entry_date, 0, 10);

                    return $date >= $period->starts_on->toDateString() && $date <= $period->ends_on->toDateString();
                });
            })
            ->map(fn ($exam) => [
                'id' => $exam->id, 'title' => $exam->title, 'date' => $exam->scheduled_on?->toDateString(),
                'instructions' => $exam->instructions, 'maximum_score' => $exam->maximum_score,
                'subject' => $exam->teachingAssignment->lmsCourse?->title ?? $exam->teachingAssignment->learning_area,
                'period' => $exam->teachingAssignment->academicPeriod->name,
                'report_id' => $reports->get($exam->teachingAssignment->academic_period_id)?->id,
            ])->values()->all();
    }

    public function show_course(int $id, string $tab)
    {
        $user = Auth::user();
        $course = $this->studentService->getEnrolledCourse($id, $user);
        $props = $this->studentService->getEnrolledCourseOverview($id, $tab, $user);
        $zoomConfig = $tab === 'live_classes' ? $this->zoomLiveService->clientCapabilities() : null;
        $watchHistory = $this->coursePlayerService->getWatchHistory(['course_id' => $id]);
        if ($tab === 'modules' && ! $watchHistory) {
            $watchHistory = app(\Modules\Course\Services\CourseSectionService::class)->initWatchHistory($id, 'lesson', $user->id);
        }
        $completion = $course ? $this->coursePlayerService->calculateCompletion($course, $watchHistory) : null;

        return Inertia::render('student/course', [
            ...$props,
            'tab' => $tab,
            'course' => $course,
            'watchHistory' => $watchHistory,
            'zoomConfig' => $zoomConfig,
            'completion' => $completion,
        ]);
    }

    public function show_exam(Request $request, int $id, string $tab)
    {
        $user = Auth::user();
        abort_unless($user instanceof User, 401);
        $exam = $this->examEnrollment->getEnrolledExam($id, $user);
        $canViewResults = $this->onlineExamAccess->canViewResults($user, $exam);
        $attempts = $canViewResults
            ? $this->examAttempt->getExamAttempts(['exam_id' => $id, 'user_id' => $user->id])
            : collect();
        $bestAttempt = $canViewResults
            ? $this->examAttempt->getBestExamAttempt($id, $user->id)
            : null;
        $props = $this->studentService->getEnrolledExamTabProps($id, $tab, $user);
        if (! $canViewResults && $tab === 'certificate') {
            $props['certificateTemplate'] = null;
            $props['marksheetTemplate'] = null;
            $props['studentMarks'] = null;
        }

        if ($tab === 'resources') {
            $exam->load('resources');
        }

        if ($canViewResults && $tab === 'attempts' && $request->attempt) {
            $attemptId = (int) $request->attempt;
            $props['attempt'] = $this->examAttempt->getExamAttempt($attemptId, [
                'user_id' => $user->id,
                'relations' => ['exam', 'attempt_answers.exam_question.question_options'],
            ]);
        }

        return Inertia::render('student/exam/index', [
            ...$props,
            'tab' => $tab,
            'exam' => $exam,
            'attempts' => $attempts,
            'bestAttempt' => $bestAttempt,
            'resultsHeld' => ! $canViewResults,
        ]);
    }

    /**
     * Update the authenticated student's profile information.
     */
    public function update_profile(UpdateStudentProfileRequest $request)
    {
        $this->studentService->updateProfile($request->validated(), Auth::user()->id);

        return redirect()->back()->with('success', 'Profile updated successfully');
    }
}
