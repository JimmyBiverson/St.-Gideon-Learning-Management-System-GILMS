<?php

namespace Modules\Course\Http\Controllers;

use App\Enums\ExpiryLimitType;
use App\Enums\LevelType;
use App\Enums\PricingType;
use App\Enums\StatusType;
use App\Http\Controllers\Controller;
use App\Services\AcademicSubjectCatalog;
use App\Services\InstitutionRoleAccess;
use App\Services\InstructorService;
use App\Services\SettingsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Modules\Course\Actions\GenerateCourseMetaTagsAction;
use Modules\Course\Http\Requests\StoreCourseRequest;
use Modules\Course\Http\Requests\UpdateCourseRequest;
use Modules\Course\Http\Requests\UpdateCourseStatusRequest;
use Modules\Course\Models\CourseEnrollment;
use Modules\Course\Models\Course;
use Modules\Course\Models\LessonResource;
use Modules\Course\Models\SectionLesson;
use Modules\Course\Services\AssignmentSubmissionService;
use Modules\Course\Services\CourseCategoryService;
use Modules\Course\Services\CoursePlayerService;
use Modules\Course\Services\CourseReviewService;
use Modules\Course\Services\CourseSectionService;
use Modules\Course\Services\CourseService;
use Modules\Course\Services\CourseWishlistService;
use Modules\Course\Services\ZoomLiveService;

class CourseController extends Controller
{
    public function __construct(
        protected CourseService $courseService,
        protected ZoomLiveService $zoomLiveService,
        protected CourseCategoryService $categoryService,
        protected InstructorService $instructorService,
        protected CourseSectionService $courseSectionService,
        protected CoursePlayerService $coursePlayerService,
        protected CourseWishlistService $wishlistService,
        protected CourseReviewService $reviewService,
        protected AssignmentSubmissionService $submissionService,
        protected GenerateCourseMetaTagsAction $metaTagsAction,
        protected SettingsService $settingsService,
    ) {}

    public function index(Request $request)
    {
        $statuses = StatusType::cases();
        $courses = $this->courseService->getCourses(
            [
                ...$request->all(),
                'paginate' => true,
                'instructor_id' => isAdmin() ? null : Auth::user()?->instructor_id,
                'assignments_count' => true,
                'select' => 'id,title,status,price,mode,course_category_id,course_category_child_id,instructor_id',
                'relations' => [
                    'instructor:id,user_id',
                    'instructor.user:id,name,email',
                    'course_category:id,title',
                    'course_category_child:id,title',
                ],
            ]
        );

        $view = $request->query('view') === 'lessons' ? 'lessons' : 'courses';

        return Inertia::render('Course/dashboard/index', compact('courses', 'statuses', 'view'));
    }

    public function category_courses(Request $request, string $categoryId, ?string $categoryChildId = null)
    {
        $user = Auth::user() ? Auth::user() : null;

        $levels = LevelType::cases();
        $prices = PricingType::cases();
        $category = $this->categoryService->getCategoryBySlug($categoryId);
        $categoryChild = $this->categoryService->getCategoryChildBySlug($categoryChildId);
        $wishlists = $this->wishlistService->getWishlists(['user_id' => $user ? $user->id : null]);
        $categories = $this->categoryService->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title,slug',
            'relations' => 'category_children:id,title,slug,course_category_id',
        ]));
        $courses = $this->courseService->getCourses([
            ...$request->all(),
            'courses_per_page' => 12,
            'category' => $category ? $category->id : 'all',
            'category_child' => $categoryChild ? $categoryChild->id : 'all',
            'mode' => 'public',
            'status' => 'approved',
            'reviews_count' => true,
            'average_rating' => true,
            'lessons_duration' => true,
            'enrollments_count' => true,
            'select' => 'id,title,slug,price,discount,discount_price,thumbnail,pricing_type',
            'paginate' => true,
        ]);

        // Generate meta tags using action class
        $metaTags = $this->metaTagsAction->forCourseListing($courses, $category, $categoryChild);

        return Inertia::render('Course/courses/index', compact(
            'levels',
            'prices',
            'courses',
            'categories',
            'category',
            'categoryChild',
            'wishlists'
        ))->withViewData($metaTags);
    }

    public function create(Request $request)
    {
        $labels = LevelType::cases();
        $prices = PricingType::cases();
        $expiries = ExpiryLimitType::cases();
        $instructors = $this->instructorService->getInstructors([
            'admin' => isAdmin(),
            'status' => 'approved',
            'relations' => ['user:id,name'],
        ]);
        $categories = $this->categoryService->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title',
            'relations' => 'category_children:id,title,course_category_id',
        ]));

        $user = $request->user();
        $aiInstructorId = $user?->instructor_id;
        if (! $aiInstructorId && $user) {
            $aiInstructorId = $this->instructorService->getInstructorByUserId($user->id)?->id;
        }

        $documentLimitMb = min(10, \Illuminate\Http\UploadedFile::getMaxFilesize() / 1048576);
        return Inertia::render('Course/dashboard/create', compact(
            'documentLimitMb',
            'labels',
            'prices',
            'expiries',
            'categories',
            'instructors',
            'aiInstructorId'
        ));
    }

    public function store(StoreCourseRequest $request)
    {
        $this->courseService->createCourse($request->validated());

        return redirect(route('courses.index'))->with('success', 'Course added successfully');
    }

    public function document(Request $request, SectionLesson $lesson, string $filename)
    {
        abort_unless($this->canReadTopicNotes($request, $lesson->course), 403);

        abort_unless($lesson->lesson_type === 'document', 404);
        $media = $lesson->getFirstMedia('learning_document');
        $upload = $media ? null : $lesson->documentUpload();
        $name = $media?->file_name ?? $upload?->original_filename;
        $disk = $media?->disk ?? $upload?->disk;
        $path = $media?->getPathRelativeToRoot() ?? $upload?->file_path;
        abort_unless($name && basename(str_replace('\\', '/', $name)) === $filename
            && $path && $disk && config("filesystems.disks.{$disk}"), 404);
        $storage = Storage::disk($disk);
        abort_unless($storage->exists($path), 404);

        $headers = [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ];
        $inlineType = match (strtolower(pathinfo($filename, PATHINFO_EXTENSION))) {
            'pdf' => 'application/pdf',
            'txt', 'csv' => 'text/plain; charset=UTF-8',
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            default => null,
        };
        if ($request->boolean('download') || $inlineType === null) {
            return $storage->download($path, $filename, $headers + ['Content-Type' => 'application/octet-stream']);
        }

        $headers['Content-Type'] = $inlineType;

        return config("filesystems.disks.{$disk}.driver") === 'local'
            ? response()->file($storage->path($path), $headers)
            : $storage->response($path, $filename, $headers);
    }

    public function downloadTopicText(Request $request, SectionLesson $lesson)
    {
        abort_unless($this->canReadTopicNotes($request, $lesson->course), 403);
        abort_unless((bool) $lesson->status && $lesson->lesson_type === 'text', 404);
        $html = preg_replace('/<\/(?:p|div|li|h[1-6])>|<br\s*\/?>/i', "\n", $lesson->lesson_src ?? '');
        $text = trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));

        return response()->streamDownload(fn () => print($text), 'topic-'.$lesson->id.'-notes.txt', [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function downloadTopicResource(Request $request, LessonResource $resource)
    {
        $lesson = $resource->section_lesson;
        abort_unless($lesson && $this->canReadTopicNotes($request, $lesson->course), 403);
        abort_unless((bool) $lesson->status && $resource->type === 'file', 404);
        $upload = \App\Models\ChunkedUpload::where('file_url', $resource->resource)->first();
        if ($upload && config("filesystems.disks.{$upload->disk}")) {
            $disk = Storage::disk($upload->disk);
            if ($disk->exists($upload->file_path)) {
                return $disk->download($upload->file_path, $upload->original_filename, ['Cache-Control' => 'private, no-store']);
            }
        }
        $path = parse_url($resource->resource, PHP_URL_PATH) ?: '';
        if (str_starts_with($path, '/storage/lessons/') && ! preg_match('~(?:^|/)\.\.(?:/|$)|[\\\\%]~', $path)) {
            $path = substr($path, strlen('/storage/'));
            if (Storage::disk('public')->exists($path)) {
                return Storage::disk('public')->download($path, null, ['Cache-Control' => 'private, no-store']);
            }
        }
        abort(404);
    }

    private function canReadTopicNotes(Request $request, Course $course): bool
    {
        $user = $request->user();

        if (! $user) {
            return false;
        }
        if ($user->role === 'admin'
            || ($user->role === 'instructor' && $user->instructor_id && (int) $user->instructor_id === (int) $course->instructor_id)
            || CourseEnrollment::ofUser($user->id)->ofCourse($course->id)->active()->exists()) {
            return true;
        }

        $membership = $user->role === 'student' && $user->hasVerifiedEmail() && $course->pricing_type === 'free'
            ? app(InstitutionRoleAccess::class)->currentMembership($user, $request)
            : null;

        return $membership && app(AcademicSubjectCatalog::class)->canReviewExpiredFreeSubject($membership, $course->id);
    }

    private function topicNotes(Course $course): array
    {
        $lessons = SectionLesson::ofCourse($course->id)->active()->with(['resources', 'media'])->get()->groupBy('course_section_id');

        return $course->sections->map(function ($section) use ($lessons) {
            $topics = $lessons->get($section->id, collect())
                ->map(function (SectionLesson $lesson) {
                    $document = $lesson->getFirstMedia('learning_document');
                    $written = $lesson->lesson_type === 'text' && filled($lesson->lesson_src);
                    $files = $lesson->resources->filter(fn ($resource) => $resource->type === 'file'
                        || ($resource->type === 'link' && preg_match('~^https?://~i', $resource->resource)))
                        ->map(fn ($resource) => [
                            'title' => $resource->title,
                            'url' => $resource->type === 'file' ? route('lessons.notes.resource', $resource, false) : $resource->resource,
                            'download' => $resource->type === 'file',
                        ])->values();
                    if ($document) {
                        $files->prepend([
                            'title' => $document->name,
                            'url' => route('lessons.document', ['lesson' => $lesson, 'filename' => $document->file_name, 'download' => 1], false),
                            'view' => in_array(strtolower(pathinfo($document->file_name, PATHINFO_EXTENSION)), ['pdf', 'txt', 'csv'], true)
                                ? route('lessons.document', ['lesson' => $lesson, 'filename' => $document->file_name], false) : null,
                            'download' => true,
                        ]);
                    }
                    return [
                        'id' => $lesson->id,
                        'title' => $lesson->title,
                        'text' => $written ? $lesson->lesson_src : null,
                        'download' => $written ? route('lessons.notes.text', $lesson, false) : null,
                        'files' => $files,
                    ];
                })->filter(fn ($topic) => $topic['text'] || $topic['files']->isNotEmpty())->values();

            return ['id' => $section->id, 'title' => $section->title, 'topics' => $topics];
        })->filter(fn ($section) => $section['topics']->isNotEmpty())->values()->all();
    }

    public function show(Request $request, $slug, $id)
    {
        // validate slug
        if (empty($slug)) {
            return redirect()->back();
        }

        // course details
        $course = $this->courseService->getGuestCourseById($id);
        $enrollment = $this->courseService->getCourseEnrollment(['course_id' => $course->id, 'select' => 'id']);

        if ($course->mode === 'private') {
            $user = Auth::user();
            if (! $user) {
                return redirect()->route('login.index');
            }

            $isEnrolledStudent = $user->role === 'student' && (bool) $enrollment;
            $isInstructorOwner = $user->role === 'instructor' && $course->instructor?->user_id === $user->id;

            $membership = $user->role === 'student' && $user->hasVerifiedEmail() && ! $isEnrolledStudent
                ? app(InstitutionRoleAccess::class)->currentMembership($user, $request)
                : null;
            $canRegister = $membership && app(AcademicSubjectCatalog::class)->isOfferedNow($membership, $course->id);
            if (! isAdmin() && ! $isInstructorOwner && ! $isEnrolledStudent && ! $canRegister) {
                return Inertia::render('404');
            }
        }

        $wishlists = $this->wishlistService->getWishlists(['select' => 'id,course_id']);
        $watchHistory = $this->coursePlayerService->getWatchHistory(['course_id' => $course->id, 'select' => 'id,current_watching_type,current_watching_id']);
        $reviews = $this->reviewService->getReviews(array_merge($request->all(), [
            'select' => 'id,user_id,rating,review,created_at',
            'relations' => ['user:id,name,photo'],
            'course_id' => $course->id,
            'paginate' => true,
        ]));
        $totalReviews = $this->reviewService->totalReviews($course->id);
        $approvalStatus = $this->courseService->validateCourseForApproval($course);

        if ($course->exists()) {
            // Generate meta tags using action class
            $metaTags = $this->metaTagsAction->forSingleCourse($course);

            return Inertia::render(
                'Course/courses/show',
                [
                    'course' => $course,
                    'enrollment' => $enrollment,
                    'watchHistory' => $watchHistory,
                    'approvalStatus' => $approvalStatus,
                    'wishlists' => $wishlists,
                    'reviews' => $reviews,
                    'totalReviews' => $totalReviews,
                    'topicNotes' => $this->canReadTopicNotes($request, $course) ? $this->topicNotes($course) : null,
                ]
            )->withViewData($metaTags);
        } else {
            return redirect()->back();
        }
    }

    public function edit(Request $request, string $id)
    {
        $tab = $request->tab;
        $assignment = $request->assignment;

        $labels = LevelType::cases();
        $prices = PricingType::cases();
        $expiries = ExpiryLimitType::cases();
        $statuses = StatusType::cases();
        $zoomConfig = $this->zoomLiveService->clientCapabilities();
        $course = $this->courseService->getEditCourseById($id);
        $watchHistory = $this->coursePlayerService->getWatchHistory([
            'course_id' => $course->id,
            'select' => 'id,current_watching_type,current_watching_id',
        ]);
        $instructors = isAdmin() ? $this->instructorService->getInstructors([
            'status' => 'approved',
            'relations' => ['user:id,name'],
        ]) : null;
        $categories = $this->categoryService->getCategories(array_merge($request->all(), [
            'default' => false,
            'select' => 'id,title',
            'relations' => 'category_children:id,title,course_category_id',
        ]));
        $approvalStatus = $this->courseService->validateCourseForApproval($course);

        $storageSetting = $this->settingsService->getSetting(['type' => 'storage']);
        $storageDriver = $storageSetting ? ($storageSetting['fields']['storage_driver'] ?? 'local') : 'local';
        $videoProvider = $storageDriver === 'bunny' ? 'bunny' : 'default';

        $submissions = null;
        if ($assignment) {
            $submissions = $this->submissionService->getSubmissions(array_merge($request->all(), [
                'course_assignment_id' => $assignment,
                'relations' => ['assignment', 'student', 'grader'],
                'paginate' => true,
            ]));
        }

        return Inertia::render(
            'Course/dashboard/update',
            [
                'tab' => $tab,
                'assignment' => $assignment,
                'prices' => $prices,
                'videoProvider' => $videoProvider,
                'course' => $course,
                'statuses' => $statuses,
                'labels' => $labels,
                'expiries' => $expiries,
                'categories' => $categories,
                'assignments' => $course->assignments,
                'submissions' => $submissions,
                'watchHistory' => $watchHistory,
                'approvalStatus' => $approvalStatus,
                'zoomConfig' => $zoomConfig,
                'instructors' => $instructors,
            ]
        );
    }

    public function update(UpdateCourseRequest $request, $id)
    {
        $this->courseService->updateCourse($id, $request->validated());

        return back()->with('success', "Course $request->tab updated successfully");
    }

    public function status(UpdateCourseStatusRequest $request, $id)
    {
        $this->courseService->updateCourse($id, [...$request->validated(), 'tab' => 'status']);

        return back()->with('success', 'Course status changed successfully');
    }

    public function destroy($id)
    {
        $this->courseService->deleteCourse($id);

        return redirect(route('courses.index'))->with('success', 'Course deleted successfully');
    }
}
