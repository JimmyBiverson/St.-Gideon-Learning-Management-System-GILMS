<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInstructorRequest;
use App\Http\Requests\UpdateInstructorRequest;
use App\Http\Requests\UpdateInstructorStatusRequest;
use App\Models\Instructor;
use App\Services\InstructorService;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class InstructorController extends Controller
{
    public function __construct(
        protected UserService $userService,
        protected InstructorService $instructorService,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $instructors = $this->instructorService->getInstructors(array_merge($request->all(), [
            'paginate' => true,
            'courses_count' => true,
            'status' => 'approved',
            'relations' => ['user:id,name,email,photo'],
            'select' => 'id,user_id,status',
        ]));

        return Inertia::render('dashboard/instructors/index', compact('instructors'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $users = $this->userService->getUsers(['select' => 'id,name']);

        return Inertia::render('dashboard/instructors/create-update', compact('users'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreInstructorRequest $request)
    {
        $this->instructorService->createInstructor($request->validated());

        return redirect()->back()->with('success', 'Instructor application submitted successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $instructor = $this->instructorService->getInstructorProfile($id);

        // Generate meta tags for SEO and social sharing
        $system = app('system');
        $siteName = $system->fields['name'] ?? 'Mentor Learning Management System';
        $siteUrl = request()->url();

        $pageTitle = $instructor->user->name . ' - Expert Instructor | ' . $siteName;
        $pageDescription = 'Learn from ' . $instructor->user->name . ', an expert instructor with ' . count($instructor->courses) . ' courses and ' . $instructor->enrollments_count . ' students. Average rating: ' . ($instructor->average_rating ? number_format($instructor->average_rating, 1) : 'New') . ' stars.';
        $pageKeywords = $instructor->user->name . ', instructor, online courses, ' . ($system->fields['keywords'] ?? 'learning, education') . ', teacher, expert';
        $instructorImage = $instructor->user->photo ?? '';
        $ogTitle = $instructor->user->name . ' - Expert Instructor';

        return Inertia::render('instructors/show', compact('instructor'))->withViewData([
            'metaTitle' => $pageTitle,
            'metaDescription' => $pageDescription,
            'metaKeywords' => $pageKeywords,
            'ogTitle' => $ogTitle,
            'ogDescription' => $pageDescription,
            'ogImage' => $instructorImage,
            'ogUrl' => $siteUrl,
            'ogType' => 'profile',
            'twitterCard' => 'summary',
            'twitterTitle' => $ogTitle,
            'twitterDescription' => $pageDescription,
            'twitterImage' => $instructorImage,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Instructor $instructor)
    {
        $instructor->load('user:id,name');

        return Inertia::render('dashboard/instructors/create-update', compact('instructor'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateInstructorRequest $request, string $id)
    {
        $this->instructorService->updateInstructor($request->validated(), $id);

        return redirect()->back()->with('success', 'Instructor application updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Instructor $instructor)
    {
        $this->instructorService->deleteInstructor($instructor);

        return back()->with('success', 'Instructor application deleted successfully');
    }

    public function applications(Request $request)
    {
        $applications = $this->instructorService->getInstructors(array_merge($request->all(), [
            'paginate' => true,
            'status' => ['pending', 'rejected'],
            'admin' => true,
            'pending_first' => true,
            'instructors_search' => trim((string) $request->query('instructors_search', '')),
            'relations' => ['user:id,name,email,photo', 'user.media'],
            'select' => 'id,user_id,status,resume',
        ]));

        $applications->through(function (Instructor $application) {
            $path = parse_url($application->resume ?? '', PHP_URL_PATH) ?: '';
            $media = $application->user?->getMedia('*', ['name' => 'resume'])->last();
            $extension = strtolower(pathinfo($media?->file_name ?? '', PATHINFO_EXTENSION));
            if (! $media && preg_match('~/storage/\d+/[^/]+\.(pdf|docx?)$~i', $path, $match)) {
                $extension = strtolower($match[1]);
            }
            if (in_array($extension, ['pdf', 'doc', 'docx'], true)) {
                $application->resume = route('instructors.resume', [$application, $extension], false);
            }
            $application->user?->unsetRelation('media');

            return $application;
        });

        return Inertia::render('dashboard/instructors/applications', compact('applications'));
    }

    public function resume(Request $request, Instructor $instructor, string $extension)
    {
        $media = $instructor->user->getMedia('*', ['name' => 'resume'])->last();
        if ($media && strtolower(pathinfo($media->file_name, PATHINFO_EXTENSION)) === $extension) {
            $path = $media->getPathRelativeToRoot();
            $disk = Storage::disk($media->disk);
            $headers = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];
            if ($disk->exists($path)) {
                if ($extension === 'pdf' && $request->expectsJson()) {
                    return response()->json(['pdf' => base64_encode($disk->get($path))], 200, $headers);
                }
                return response($disk->get($path), 200, $headers + [
                    'Content-Type' => $disk->mimeType($path) ?: 'application/octet-stream',
                ]);
            }

            // Older installations copied the public disk into the web root.
            if ($media->disk === 'public' && is_file(public_path('storage/'.$path))) {
                if ($extension === 'pdf' && $request->expectsJson()) {
                    return response()->json(['pdf' => base64_encode(file_get_contents(public_path('storage/'.$path)))], 200, $headers);
                }
                return response()->file(public_path('storage/'.$path), $headers);
            }
        }

        return response('The uploaded résumé is missing from storage. Ask the applicant to upload it again from their pending application.', 410,
            ['Content-Type' => 'text/plain; charset=UTF-8', 'Cache-Control' => 'no-store']);
    }

    public function status(UpdateInstructorStatusRequest $request, string $id)
    {
        $data = $request->validated();
        $mailDelivered = $this->instructorService->reviewApplication($id, $data, $request->user());

        $response = back()->with('success', 'Instructor application marked '.$data['status'].'.');
        if (! $mailDelivered) {
            $response->with('warning', 'The decision was saved. At least one email could not be sent. Check the mail settings.');
        }

        return $response;
    }
}
