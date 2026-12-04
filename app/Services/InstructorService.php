<?php

namespace App\Services;

use App\Models\Instructor;
use App\Models\User;
use App\Notifications\InstructorApprovalNotification;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class InstructorService extends MediaService
{
    public function getInstructorById(string $id): ?Instructor
    {
        return Instructor::with(['user'])->find($id);
    }

    public function getInstructorByUserId(string|int|null $userId): ?Instructor
    {
        return Instructor::byUserId($userId)->latest('id')->first();
    }

    public function getInstructors(array $data): LengthAwarePaginator|Collection
    {
        $pageNumber = array_key_exists('instructors_page', $data) ? intval($data['instructors_page']) : 1;
        $perPage = array_key_exists('instructors_per_page', $data) ? intval($data['instructors_per_page']) : 10;

        $instructors = Instructor::when(! (array_key_exists('admin', $data) && $data['admin']), function ($query) {
            return $query->whereHas('user', function ($query) {
                $query->where('role', '!=', 'admin');
            });
        })
            ->when(filled($data['instructors_search'] ?? null), function ($query) use ($data) {
                return $query->whereHas('user', function ($q) use ($data) {
                    $q->where('name', 'LIKE', '%'.$data['instructors_search'].'%')
                        ->orWhere('email', 'LIKE', '%'.$data['instructors_search'].'%');
                });
            })
            ->when($data['pending_first'] ?? false, fn ($query) => $query
                ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")->latest('id'))
            ->when(array_key_exists('select', $data), function ($query) use ($data) {
                $columns = is_array($data['select']) ? $data['select'] : explode(',', $data['select']);

                return $query->select($columns);
            })
            ->when(array_key_exists('relations', $data), function ($query) use ($data) {
                return $query->with($data['relations']);
            })
            ->when(array_key_exists('courses_count', $data) && $data['courses_count'], function ($query) {
                return $query->withCount('courses');
            })
            ->when(array_key_exists('status', $data), function ($query) use ($data) {
                if (is_array($data['status'])) {
                    return $query->whereIn('status', $data['status']);
                }

                return $query->where('status', $data['status']);
            })
            ->when(array_key_exists('reviews_count', $data) && $data['reviews_count'], function ($query) {
                return $query->selectRaw('(SELECT COUNT(*) FROM course_reviews
                  INNER JOIN courses ON course_reviews.course_id = courses.id
                  WHERE courses.instructor_id = instructors.id) as reviews_count');
            })
            ->when(array_key_exists('average_rating', $data) && $data['average_rating'], function ($query) {
                return $query->selectRaw('(SELECT AVG(rating) FROM course_reviews
                  INNER JOIN courses ON course_reviews.course_id = courses.id
                  WHERE courses.instructor_id = instructors.id) as average_rating');
            })
            ->when(array_key_exists('enrollments_count', $data) && $data['enrollments_count'], function ($query) {
                return $query->selectRaw('(SELECT COUNT(DISTINCT course_enrollments.user_id) FROM course_enrollments
                  INNER JOIN courses ON course_enrollments.course_id = courses.id
                  WHERE courses.instructor_id = instructors.id) as enrollments_count');
            });

        if (array_key_exists('paginate', $data) && $data['paginate']) {
            return $instructors->paginate($perPage, ['*'], 'instructors_page', $pageNumber);
        }

        return $instructors->get();
    }

    public function getInstructorProfile(string $id): Instructor
    {
        return Instructor::where('id', $id)
            ->with([
                'user',
                'courses' => function ($query) {
                    $query->approved()
                        ->with('sections.section_lessons')
                        ->withCount('enrollments')
                        ->withCount('reviews')
                        ->withAvg('reviews as average_rating', 'rating');
                },
                'exams' => function ($query) {
                    $query->withCount('enrollments')
                        ->withCount('reviews')
                        ->withAvg('reviews as average_rating', 'rating');
                },
            ])
            ->withCount(['courses', 'exams'])
            ->selectRaw('(SELECT COUNT(*) FROM course_reviews 
            INNER JOIN courses ON course_reviews.course_id = courses.id 
            WHERE courses.instructor_id = instructors.id) as reviews_count')
            ->selectRaw('(SELECT AVG(rating) FROM course_reviews 
            INNER JOIN courses ON course_reviews.course_id = courses.id 
            WHERE courses.instructor_id = instructors.id) as average_rating')
            ->selectRaw('(SELECT COUNT(DISTINCT user_id) FROM course_enrollments
            INNER JOIN courses ON course_enrollments.course_id = courses.id
            WHERE courses.instructor_id = instructors.id) as enrollments_count')
            ->selectRaw('(SELECT COUNT(*) FROM exams WHERE exams.instructor_id = instructors.id) as total_exam_count')
            ->selectRaw('(SELECT COUNT(DISTINCT exam_enrollments.user_id) FROM exam_enrollments
            INNER JOIN exams ON exam_enrollments.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_students_count')
            ->selectRaw('(SELECT COUNT(*) FROM exam_reviews
            INNER JOIN exams ON exam_reviews.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_reviews_count')
            ->selectRaw('(SELECT AVG(rating) FROM exam_reviews
            INNER JOIN exams ON exam_reviews.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_average_rating')
            ->first();
    }

    public function getInstructorWithStatistics(string $id): Instructor
    {
        return Instructor::where('id', $id)
            ->with(['user'])
            ->withCount(['courses', 'exams'])
            ->selectRaw('(SELECT COUNT(*) FROM course_reviews 
            INNER JOIN courses ON course_reviews.course_id = courses.id 
            WHERE courses.instructor_id = instructors.id) as reviews_count')
            ->selectRaw('(SELECT AVG(rating) FROM course_reviews 
            INNER JOIN courses ON course_reviews.course_id = courses.id 
            WHERE courses.instructor_id = instructors.id) as average_rating')
            ->selectRaw('(SELECT COUNT(DISTINCT user_id) FROM course_enrollments
            INNER JOIN courses ON course_enrollments.course_id = courses.id
            WHERE courses.instructor_id = instructors.id) as enrollments_count')
            ->selectRaw('(SELECT COUNT(*) FROM exams WHERE exams.instructor_id = instructors.id) as total_exam_count')
            ->selectRaw('(SELECT COUNT(DISTINCT exam_enrollments.user_id) FROM exam_enrollments
            INNER JOIN exams ON exam_enrollments.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_instructors_count')
            ->selectRaw('(SELECT COUNT(*) FROM exam_reviews
            INNER JOIN exams ON exam_reviews.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_reviews_count')
            ->selectRaw('(SELECT AVG(rating) FROM exam_reviews
            INNER JOIN exams ON exam_reviews.exam_id = exams.id
            WHERE exams.instructor_id = instructors.id) as total_exam_average_rating')
            ->first();
    }

    public function createInstructor(array $data): Instructor
    {
        $isAdmin = Auth::user()->role === 'admin';
        [$user, $instructor] = DB::transaction(function () use ($data, $isAdmin) {
            $user = User::query()->lockForUpdate()->findOrFail($data['user_id']);
            if ($this->getInstructorByUserId($user->id)) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'resume' => 'This account already has an instructor application. Open the existing application to update it.',
                ]);
            }
            $instructor = Instructor::create([
                ...$data,
                'skills' => json_encode($data['skills']),
                'resume' => $this->addNewDeletePrev($user, $data['resume'], 'resume'),
                'status' => $isAdmin ? 'approved' : 'pending',
            ]);
            $user->update(['instructor_id' => $instructor->id] + ($isAdmin && $user->role !== 'admin' ? ['role' => 'instructor'] : []));
            return [$user, $instructor];
        });

        if (! $isAdmin) {
            $this->notifyApplication($user, User::where('role', 'admin')->first(), ['status' => 'pending']);
        }

        return $instructor;
    }

    public function updateInstructor(array $data, string $id): Instructor
    {
        $user = Auth::user();
        $instructor = Instructor::findOrFail($id);

        if (array_key_exists('resume', $data) && $data['resume']) {
            $data['resume'] = $this->addNewDeletePrev($instructor->user, $data['resume'], 'resume');
        }

        if (array_key_exists('skills', $data) && is_array($data['skills'])) {
            $data['skills'] = json_encode($data['skills']);
        }

        $filteredData = array_filter($data, function ($value) {
            return $value !== null;
        });

        if ($user->role !== 'admin') {
            $instructor->update([...$filteredData, 'status' => 'pending']);

            $this->notifyApplication($instructor->user, User::where('role', 'admin')->first(), ['status' => 'pending']);
        }

        $instructor->update($filteredData);

        return $instructor;
    }

    public function reviewApplication(string $id, array $data, User $reviewer): bool
    {
        $applicant = DB::transaction(function () use ($id, $data) {
            $application = Instructor::query()->lockForUpdate()->findOrFail($id);
            if ($application->status === $data['status']) {
                return null;
            }

            $application->update(['status' => $data['status']]);
            $user = $application->user;
            if ($application->status === 'approved' && $user->role !== 'admin') {
                $user->update(['role' => 'instructor', 'instructor_id' => $application->id]);
            } elseif ($application->status !== 'approved' && $user->role === 'instructor'
                && (int) $user->instructor_id === $application->id) {
                $user->update(['role' => 'student']);
            }
            return $user;
        });

        if (! $applicant) {
            return true;
        }

        return $this->notifyApplication($applicant, $reviewer, $data);
    }

    private function notifyApplication(User $applicant, ?User $reviewer, array $data): bool
    {
        $delivered = true;
        foreach (collect([$applicant, $reviewer])->filter()->unique('id') as $recipient) {
            $notification = new InstructorApprovalNotification($data + [
                'applicant_name' => $applicant->name,
                'reviewer' => $recipient->id !== $applicant->id,
            ]);
            Notification::sendNow($recipient, $notification, ['database']);
            try {
                Notification::sendNow($recipient, $notification, ['mail']);
            } catch (\Exception $error) {
                report($error);
                $delivered = false;
            }
        }

        return $delivered;
    }

    public function deleteInstructor(Instructor $instructor): void
    {
        DB::transaction(function () use ($instructor) {
            $admin = User::where('role', 'admin')->first();

            $instructor->courses()->update([
                'instructor_id' => $admin->instructor_id,
            ]);

            User::findOrFail($instructor->user_id)->update([
                'role' => 'student',
                'instructor_id' => null,
            ]);

            $instructor->delete();
        }, 5);
    }
}
