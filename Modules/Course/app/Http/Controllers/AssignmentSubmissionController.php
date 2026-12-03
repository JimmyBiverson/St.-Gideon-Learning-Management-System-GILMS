<?php

namespace Modules\Course\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Modules\Course\Models\AssignmentSubmission;
use Modules\Course\Http\Requests\StoreAssignmentSubmissionRequest;
use Modules\Course\Http\Requests\UpdateAssignmentSubmissionRequest;
use Modules\Course\Services\AssignmentSubmissionService;

class AssignmentSubmissionController extends Controller
{
    public function __construct(
        private AssignmentSubmissionService $submissionService,
    ) {}

    /**
     * Store a newly created submission in storage.
     */
    public function store(StoreAssignmentSubmissionRequest $request)
    {
        $this->submissionService->submitAssignment($request->validated());

        return back()->with('success', 'Assignment submitted successfully.');
    }

    public function download(Request $request, string $id)
    {
        $submission = AssignmentSubmission::with('assignment.course')->findOrFail($id);
        abort_unless($this->canViewSubmission($submission), 403);
        abort_unless($submission->attachment_type === 'file' && filled($submission->attachment_path), 404);

        $disk = 'local';
        $path = $submission->attachment_path;

        if (preg_match('/^https?:\\/\\//i', $path)) {
            $urlPath = parse_url($path, PHP_URL_PATH);
            abort_unless(is_string($urlPath) && str_starts_with($urlPath, '/storage/'), 404);
            $disk = 'public';
            $path = substr($urlPath, strlen('/storage/'));
        } elseif (str_starts_with($path, '/storage/')) {
            $disk = 'public';
            $path = substr($path, strlen('/storage/'));
        }

        abort_if(str_contains($path, '..'), 404);
        $storage = Storage::disk($disk);
        $name = $submission->attachment_name ?: basename($path);
        $headers = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        $inlineTypes = ['pdf' => 'application/pdf', 'txt' => 'text/plain; charset=UTF-8',
            'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png'];
        $inline = $request->boolean('preview') && isset($inlineTypes[$extension]);

        if ($inline) {
            $headers['Content-Type'] = $inlineTypes[$extension];
        }
        if ($storage->exists($path)) {
            return $storage->response($path, $name, $headers, $inline ? 'inline' : 'attachment');
        }
        // Some older installs populated the public directory without linking the disk.
        $legacyPath = public_path('storage/'.$path);
        abort_unless($disk === 'public' && is_file($legacyPath), 404);

        return $inline ? response()->file($legacyPath, $headers) : response()->download($legacyPath, $name, $headers);
    }

    /**
     * Update/Grade the specified submission.
     */
    public function update(UpdateAssignmentSubmissionRequest $request, string $id)
    {
        $this->submissionService->gradeSubmission($request->validated(), $id);

        return back()->with('success', 'Assignment graded successfully.');
    }

    /**
     * Get student submissions for an assignment.
     */
    public function getStudentSubmissions(string $assignmentId)
    {
        $submissions = $this->submissionService->getStudentSubmissions($assignmentId, Auth::id());

        return response()->json($submissions);
    }

    /**
     * Get a specific submission.
     */
    public function show(string $id)
    {
        $submission = $this->submissionService->getSubmissionById($id);
        abort_unless($this->canViewSubmission($submission), 403);

        return response()->json($submission);
    }

    private function canViewSubmission(AssignmentSubmission $submission): bool
    {
        $user = Auth::user();
        $submission->loadMissing('assignment.course');
        $course = $submission->assignment->course;

        return $user->role === 'admin'
            || ($user->role === 'instructor' && $user->instructor_id && (int) $user->instructor_id === (int) $course->instructor_id)
            || ($user->role === 'student' && (int) $submission->user_id === (int) $user->id);
    }
}
