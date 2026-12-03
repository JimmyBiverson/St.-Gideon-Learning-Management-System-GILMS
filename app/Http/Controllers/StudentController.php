<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateStudentProfileRequest;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\OnlineExamAccessService;
use App\Services\SchoolFeeLedgerService;
use App\Services\StudentService;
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
    public function index(Request $request, string $tab)
    {
        if ($tab !== 'courses' && ! $request->user()->hasVerifiedEmail()) {
            return redirect()
                ->route('student.index', ['tab' => 'courses'])
                ->with('error', 'Please verify your email address.');
        }

        $props = $this->studentService->getStudentData($tab);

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

    public function show_course(int $id, string $tab)
    {
        $user = Auth::user();
        $course = $this->studentService->getEnrolledCourse($id, $user);
        $props = $this->studentService->getEnrolledCourseOverview($id, $tab, $user);
        $zoomConfig = $tab === 'live_classes' ? $this->zoomLiveService->clientCapabilities() : null;
        $watchHistory = $this->coursePlayerService->getWatchHistory(['course_id' => $id]);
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
