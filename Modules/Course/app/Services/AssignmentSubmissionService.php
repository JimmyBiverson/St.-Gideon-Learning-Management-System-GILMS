<?php

namespace Modules\Course\Services;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Throwable;
use Modules\Course\Models\AssignmentSubmission;
use Modules\Course\Models\CourseEnrollment;
use Modules\Course\Models\CourseAssignment;

class AssignmentSubmissionService extends CourseSectionService
{
    public function getSubmissions(array $data): LengthAwarePaginator|Collection
    {
        $pageNumber = array_key_exists('assignment_submissions_page', $data) ? intval($data['assignment_submissions_page']) : 1;
        $perPage = array_key_exists('assignment_submissions_per_page', $data) ? intval($data['assignment_submissions_per_page']) : 10;

        $submissions = AssignmentSubmission::ofAssignment($data['course_assignment_id'])
            ->when(array_key_exists('select', $data), function ($query) use ($data) {
                $columns = is_array($data['select']) ? $data['select'] : explode(',', $data['select']);

                return $query->select($columns);
            })
            ->when(array_key_exists('relations', $data), function ($query) use ($data) {
                return $query->with($data['relations']);
            })
            ->when(array_key_exists('assignment_submissions_search', $data) && $data['assignment_submissions_search'], function ($query) use ($data) {
                return $query->whereHas('student', function ($q) use ($data) {
                    $q->where('name', 'LIKE', '%'.$data['assignment_submissions_search'].'%')
                        ->orWhere('email', 'LIKE', '%'.$data['assignment_submissions_search'].'%');
                });
            });

        if (array_key_exists('paginate', $data) && $data['paginate']) {
            return $submissions->paginate($perPage, ['*'], 'assignment_submissions_page', $pageNumber);
        }

        return $submissions->get();
    }

    public function submitAssignment(array $data): AssignmentSubmission
    {
        $user = Auth::user();
        $assignment = CourseAssignment::findOrFail($data['course_assignment_id']);
        $course = $assignment->course;
        $isCourseInstructor = $user->role === 'instructor'
            && (int) $user->instructor_id === (int) $course->instructor_id;
        $isEnrolledStudent = $user->role === 'student'
            && CourseEnrollment::query()
                ->where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->active()
                ->exists();

        abort_unless($user->role === 'admin' || $isCourseInstructor || $isEnrolledStudent, 403);

        $attachment = $data['attachment'] ?? null;
        $attachmentPath = $data['attachment_path'] ?? '';
        $attachmentName = null;
        $attachmentType = $data['attachment_type'] ?? 'url';

        if ($attachment instanceof UploadedFile) {
            $attachmentPath = $attachment->store('assignment-submissions', 'local');
            $attachmentName = $attachment->getClientOriginalName();
            $attachmentType = 'file';

            if ($attachmentPath === false) {
                throw new \RuntimeException('The assignment file could not be stored.');
            }
        }
        unset($data['attachment']);

        try {
            return DB::transaction(function () use ($assignment, $user, $data, $attachmentType, $attachmentPath, $attachmentName): AssignmentSubmission {
                $lockedAssignment = CourseAssignment::query()
                    ->lockForUpdate()
                    ->findOrFail($assignment->id);
                $now = Carbon::now();
                $isLate = $lockedAssignment->deadline && $now->isAfter($lockedAssignment->deadline);

                if ($isLate && (! $lockedAssignment->late_submission
                    || ($lockedAssignment->late_deadline && $now->isAfter($lockedAssignment->late_deadline)))) {
                    throw ValidationException::withMessages([
                        'course_assignment_id' => 'The submission deadline has passed.',
                    ]);
                }

                $submissions = AssignmentSubmission::ofAssignment($lockedAssignment->id)
                    ->byStudent($user->id)
                    ->lockForUpdate();
                $attemptsUsed = (clone $submissions)->count();

                if ($attemptsUsed >= $lockedAssignment->retake) {
                    throw ValidationException::withMessages([
                        'course_assignment_id' => 'You have used all available attempts for this assignment.',
                    ]);
                }

                $attemptNumber = ((clone $submissions)->max('attempt_number') ?? 0) + 1;

                return AssignmentSubmission::create([
                    ...$data,
                    'attachment_type' => $attachmentType,
                    'attachment_path' => $attachmentPath,
                    'attachment_name' => $attachmentName,
                    'user_id' => $user->id,
                    'is_late' => $isLate,
                    'submitted_at' => $now,
                    'attempt_number' => $attemptNumber,
                ]);
            });
        } catch (Throwable $exception) {
            if ($attachment instanceof UploadedFile && $attachmentPath !== '') {
                Storage::disk('local')->delete($attachmentPath);
            }

            throw $exception;
        }
    }

    public function gradeSubmission(array $data, string $id): bool
    {
        $user = Auth::user();
        $submission = AssignmentSubmission::with('assignment.course')->findOrFail($id);
        $course = $submission->assignment->course;

        abort_unless(
            $user->role === 'admin'
            || ($user->role === 'instructor' && $user->instructor_id && (int) $user->instructor_id === (int) $course->instructor_id),
            403,
        );

        return $submission->update([...$data, 'grader_id' => $user->id]);
    }

    public function getStudentSubmissions(string $assignmentId, string $userId)
    {
        return AssignmentSubmission::ofAssignment($assignmentId)
            ->byStudent($userId)
            ->with(['assignment', 'grader'])
            ->orderBy('attempt_number', 'desc')
            ->get();
    }

    public function getSubmissionById(string $id)
    {
        return AssignmentSubmission::with([
            'assignment',
            'student',
            'grader',
        ])
            ->findOrFail($id);
    }
}
