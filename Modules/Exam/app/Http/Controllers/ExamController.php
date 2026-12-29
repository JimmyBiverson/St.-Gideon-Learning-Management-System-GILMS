<?php

namespace Modules\Exam\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\InstitutionPhysicalExam;
use App\Enums\LevelType;
use App\Enums\PricingType;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\InstructorService;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Exam\Http\Requests\ExamRequest;
use Modules\Exam\Http\Requests\UpdateExamRequest;
use Modules\Exam\Models\Exam;
use Modules\Exam\Services\ExamAttemptService;
use Modules\Exam\Services\ExamCategoryService;
use Modules\Exam\Services\ExamEnrollmentService;
use Modules\Exam\Services\ExamReviewService;
use Modules\Exam\Services\ExamService;
use Modules\Exam\Services\ExamWishlistService;

class ExamController extends Controller
{
    public function __construct(
        protected ExamService $exam,
        protected ExamReviewService $examReview,
        protected ExamCategoryService $examCategory,
        protected ExamEnrollmentService $examEnrollment,
        protected ExamWishlistService $examWishlist,
        protected ExamAttemptService $examAttempt,
        protected InstructorService $instructor,
    ) {}

    /**
     * Display a listing of exams
     */
    public function index(Request $request, InstitutionRoleAccess $access): Response
    {
        $exams = $this->exam->getAllExams(array_merge(
            $request->all(),
            [
                'paginate' => true,
                'instructor_id' => isAdmin() ? null : Auth::user()?->instructor_id,
                'relations' => ['instructor:id,user_id', 'instructor.user:id,name,email', 'exam_category:id,title'],
                'select' => 'id,title,slug,status,price,level,discount_price,instructor_id,exam_category_id,pricing_type',
                'enrollments_count' => true,
                'attempts_count' => true,
            ]
        ));

        $actor = $request->user();
        $institution = $access->currentMembership($actor, $request)?->institution;
        $permissions = $institution ? $access->permissionsFor($actor, $institution, $request) : [];
        $managesAcademics = in_array('institution.academics.manage', $permissions, true);
        $canSchedulePhysical = in_array('reports.submit', $permissions, true) && $institution
            && \App\Models\InstitutionTeachingAssignment::where('institution_id', $institution->id)
                ->where('teacher_user_id', $actor->id)->where('is_active', true)->exists();
        $canOpenPhysicalExams = $managesAcademics || in_array('reports.submit', $permissions, true);
        $examType = $canOpenPhysicalExams && $request->query('exam_type') === 'physical' ? 'physical' : 'online';
        $physicalExams = $examType === 'physical' ? InstitutionPhysicalExam::query()
            ->where('institution_id', $institution->id)
            ->whereHas('teachingAssignment', fn ($query) => $query->where('is_active', true)
                ->when(! $managesAcademics, fn ($own) => $own->where('teacher_user_id', $actor->id)))
            ->with(['teachingAssignment.academicPeriod:id,name', 'teachingAssignment.lmsCourse:id,title'])
            ->withExists('markSubmissions')
            ->latest('id')->paginate(15, ['*'], 'physical_page')->appends(['exam_type' => 'physical'])
            ->through(fn (InstitutionPhysicalExam $paper) => [
                'id' => $paper->id, 'title' => $paper->title, 'assignment' => $paper->teaching_assignment_id,
                'subject' => $paper->teachingAssignment->lmsCourse?->title ?? $paper->teachingAssignment->learning_area,
                'class_name' => $paper->teachingAssignment->group_name_snapshot,
                'period' => $paper->teachingAssignment->academicPeriod->name,
                'date' => $paper->scheduled_on?->toDateString(),
                'has_marks' => $paper->mark_submissions_exists,
            ]) : null;

        return Inertia::render('Exam/dashboard/exams/index', compact('exams', 'physicalExams', 'examType', 'canOpenPhysicalExams', 'canSchedulePhysical', 'managesAcademics'));
    }

    /**
     * Display exams by category (public page, similar to courses)
     */
    public function category_exams(Request $request, string $slug): Response
    {
        $levels = LevelType::cases();
        $prices = PricingType::cases();
        $category = $slug !== 'all' ? $this->examCategory->getCategoryBySlug($slug) : null;
        $wishlists = $this->examWishlist->getWishlists(['select' => 'id,exam_id']);
        $categories = $this->examCategory->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title,slug',
        ]));
        $exams = $this->exam->getAllExams([
            ...$request->all(),
            'exams_per_page' => 12,
            'category' => $category ? $category->id : 'all',
            'status' => 'published',
            'reviews_count' => true,
            'average_rating' => true,
            'enrollments_count' => true,
            'select' => 'id,title,slug,price,pricing_type,discount_price,thumbnail',
            'paginate' => true,
        ]);
        $metadata = $this->exam->getCategoryExamsMetadata($category, $exams);

        return Inertia::render('Exam/exams/index', [
            'levels' => $levels,
            'prices' => $prices,
            'exams' => $exams,
            'category' => $category,
            'categories' => $categories,
            'wishlists' => $wishlists,
        ])->withViewData($metadata);
    }

    /**
     * Show the form for creating a new exam
     */
    public function create(Request $request, InstitutionRoleAccess $access): Response
    {
        $categories = $this->examCategory->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title',
        ]));
        $instructors = $this->instructor->getInstructors([
            'status' => 'approved',
            'relations' => ['user:id,name'],
        ]);

        $periods = $this->academicPeriodsFor($request, $access);
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        $canOpenPhysicalExams = $institution && $access->hasPermission($request->user(), 'reports.view', $institution, $request);

        return Inertia::render('Exam/dashboard/exams/create', compact('categories', 'instructors', 'periods', 'canOpenPhysicalExams'));
    }

    /**
     * Store a newly created exam
     */
    public function store(ExamRequest $request, InstitutionRoleAccess $access)
    {
        $data = $request->validated();
        $this->assertPeriodCanBeAssigned($request, $access, $data['academic_period_id'] ?? null);
        $this->exam->createExam($data);

        return redirect()
            ->route('exams.index')
            ->with('success', 'Exam created successfully.');
    }

    /**
     * Show single exam details (public page)
     */
    public function show(Request $request, string $slug, string $id): Response|RedirectResponse
    {
        // validate slug
        if (empty($slug)) {
            return redirect()->back();
        }

        $tab = $request->tab ?? 'overview';

        // Get exam details
        $exam = $this->exam->getGuestExamById($id);
        $enrollment = $this->examEnrollment->getExamEnrollment(['exam_id' => $exam->id, 'select' => 'id']);
        $instructor = $this->instructor->getInstructorWithStatistics($exam->instructor_id);

        $reviews = $tab === 'reviews' ? $this->examReview->getReviews(array_merge($request->all(), [
            'select' => 'id,user_id,rating,review,created_at',
            'relations' => ['user:id,name,photo'],
            'exam_id' => $exam->id,
            'paginate' => true,
        ])) : null;
        $reviewsStatistics = $tab === 'reviews' ? $this->examReview->getExamRatingStatistics($exam->id) : null;

        $metadata = $this->exam->getExamPreviewMetadata($exam);
        $wishlist = $this->examWishlist->getExamWishlist(['exam_id' => $exam->id, 'select' => 'id']);

        return Inertia::render('Exam/exams/show', [
            'tab' => $tab,
            'exam' => $exam,
            'enrollment' => $enrollment,
            'reviews' => $reviews,
            'wishlist' => $wishlist,
            'reviewsStatistics' => $reviewsStatistics,
            'instructor' => $instructor,
        ])->withViewData($metadata);
    }

    /**
     * Show the form for editing the exam
     */
    public function edit(Request $request, Exam $exam, InstitutionRoleAccess $access): Response
    {
        $tab = $request->tab;

        // Load exam with relationships (only columns used by the frontend)
        $exam->load([
            'instructor:id,user_id',
            'instructor.user:id,name',
            'faqs:id,exam_id,question,answer',
            'requirements:id,exam_id,requirement',
            'outcomes:id,exam_id,outcome',
            'resources:id,exam_id,title,type,resource',
            'questions:id,exam_id,title,description,marks,question_type,options,sort',
            'questions.question_options:id,exam_question_id,option_text,is_correct,sort',
        ]);

        // Get categories and instructors
        $categories = $this->examCategory->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title,slug',
        ]));
        $instructors = isAdmin() ? $this->instructor->getInstructors([
            'status' => 'approved',
            'relations' => ['user:id,name'],
        ]) : null;
        $periods = $this->academicPeriodsFor($request, $access);

        // Get attempts with pagination if on attempts tab
        $attempt = null;
        $attempts = null;
        if ($request->tab == 'attempts') {
            $attempts = $this->examAttempt->getExamAttempts(array_merge($request->all(), [
                'exam_id' => $exam->id,
                'paginate' => true,
                'relations' => ['user:id,name,email'],
            ]));
            if ($request->review) {
                $attempt = $this->examAttempt->getExamAttempt((int) $request->review, [
                    'relations' => [
                        'attempt_answers:id,exam_attempt_id,exam_question_id,answer_data,is_correct,marks_obtained',
                        'attempt_answers.exam_question:id,title,description,marks,question_type,options',
                        'attempt_answers.exam_question.question_options:id,exam_question_id,option_text,is_correct',
                    ],
                ]);
            }
        }

        return Inertia::render('Exam/dashboard/exams/update', [
            'tab' => $tab,
            'exam' => $exam,
            'attempt' => $attempt,
            'attempts' => $attempts,
            'categories' => $categories,
            'instructors' => $instructors,
            'periods' => $periods,
        ]);
    }

    /**
     * Update the specified exam
     */
    public function update(UpdateExamRequest $request, Exam $exam, InstitutionRoleAccess $access)
    {
        $data = $request->validated();
        if (array_key_exists('academic_period_id', $data)) {
            $this->assertPeriodCanBeAssigned($request, $access, $data['academic_period_id']);
        }
        $this->exam->updateExam($exam, $data);

        return back()->with('success', 'Exam '.$request->tab.' updated successfully');
    }

    /**
     * Remove the specified exam
     */
    public function destroy(Exam $exam)
    {
        $this->exam->deleteExam($exam);

        return redirect()
            ->route('exams.index')
            ->with('success', 'Exam deleted successfully.');
    }

    /**
     * @return array<int, array{id: int, name: string, level: string}>
     */
    private function academicPeriodsFor(Request $request, InstitutionRoleAccess $access): array
    {
        $user = $request->user();
        if (! $user instanceof User) {
            return [];
        }

        $membership = $access->currentMembership($user, $request);
        if (! $membership?->institution
            || ! $access->hasPermission($user, 'institution.academics.manage', $membership->institution, $request)) {
            return [];
        }

        return AcademicPeriod::query()
            ->where('institution_id', $membership->institution_id)
            ->orderByDesc('starts_on')
            ->get(['id', 'name', 'level'])
            ->map(fn (AcademicPeriod $period): array => [
                'id' => $period->id,
                'name' => $period->name,
                'level' => $period->level,
            ])
            ->all();
    }

    private function assertPeriodCanBeAssigned(
        Request $request,
        InstitutionRoleAccess $access,
        mixed $periodId,
    ): void {
        if ($periodId === null || $periodId === '') {
            return;
        }

        $user = $request->user();
        abort_unless($user instanceof User, 401);
        $membership = $access->currentMembership($user, $request);
        if (! $membership?->institution
            || ! $access->hasPermission($user, 'institution.academics.manage', $membership->institution, $request)
            || ! AcademicPeriod::query()
                ->where('institution_id', $membership->institution_id)
                ->whereKey($periodId)
                ->exists()) {
            throw ValidationException::withMessages([
                'academic_period_id' => 'Choose an academic period belonging to your institution and your role permissions.',
            ]);
        }
    }
}
