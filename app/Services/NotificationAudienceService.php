<?php

namespace App\Services;

use App\Models\Institution;
use App\Models\User;
use App\Notifications\CourseActivityNotification;
use App\Notifications\LiveClassNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Modules\Course\Models\Course;
use Modules\Course\Models\CourseEnrollment;
use Modules\Course\Models\CourseLiveClass;

class NotificationAudienceService
{
    public function academicReviewRequested(
        int $institutionId,
        User $actor,
        bool $reportCard = false,
        ?int $assignmentId = null,
        ?bool $email = null,
    ): int
    {
        $institution = Institution::query()->where('status', 'active')->find($institutionId);
        if (! $institution) {
            return 0;
        }

        $access = app(InstitutionRoleAccess::class);
        $reviewers = User::active()->whereKeyNot($actor->id)
            ->whereHas('institutionMemberships', fn ($membership) => $membership
                ->where('institution_id', $institutionId)->where('status', 'active'))
            ->where(fn ($users) => $users->where('role', 'admin')
                ->orWhereHas('institutionRoleAssignments', fn ($assignment) => $assignment
                    ->where('institution_id', $institutionId)->where('is_active', true))
                ->orWhereHas('platformRoleAssignments', fn ($assignment) => $assignment
                    ->where('role_key', 'super_administrator')->where('is_active', true)))
            ->get()->filter(fn (User $reviewer) => $access->hasPermission($reviewer, 'reports.approve', $institution));

        $this->deliverActivity(
            $reviewers,
            $reportCard ? 'Report card awaiting review' : 'Exam marks awaiting review',
            $reportCard ? 'Open Academic reports and choose Report cards to review the submission.'
                : 'Open Academic reports and choose Review marks to review the submission.',
            route('school-academics.reports.index', $reportCard
                ? ['task' => 'reports', 'report_status' => 'submitted']
                : array_filter(['task' => 'review', 'review_assignment_id' => $assignmentId]), false),
            $email ?? (bool) config('notifications.email_admins'),
        );

        return $reviewers->count();
    }

    public function academicUpdate(User $recipient, string $title, string $body, string $path): void
    {
        if ((int) $recipient->status !== 1) {
            return;
        }

        $preference = match ($recipient->role) {
            'student' => 'email_students',
            'admin' => 'email_admins',
            default => 'email_instructors',
        };
        $this->deliverActivity(collect([$recipient]), $title, $body, $path, (bool) config('notifications.'.$preference, true));
    }

    public function courseStatusChanged(Course $course, ?User $actor): void
    {
        if ($course->status === 'pending') {
            $this->deliverActivity(
                $this->adminsFor($actor), 'Subject awaiting approval', $course->title.' was submitted for review.',
                route('courses.edit', $course->id, false), (bool) config('notifications.email_admins'),
            );
        } elseif ($course->status === 'approved' && $course->mode === 'public') {
            $owner = $course->instructor?->user;
            $institution = $owner ? app(InstitutionRoleAccess::class)->currentMembership($owner, request())?->institution : null;
            if ($institution) {
                $students = User::students()->active()->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institution->id)->where('status', 'active'))->get();
                $this->deliverActivity($students, 'New subject available', $course->title.' is open for enrollment.',
                    route('course.details', ['slug' => $course->slug, 'id' => $course->id], false),
                    (bool) config('notifications.email_students'));
            }
        }
    }

    public function courseContentAdded(Course $course, string $kind, string $name, ?User $actor): void
    {
        if ($course->status !== 'approved') {
            return;
        }

        $this->deliverActivity(
            $this->studentsFor($course->id, $actor?->id), 'New '.$kind.' in '.$course->title,
            $name.' is available in your subject.',
            route('student.course.show', ['id' => $course->id, 'tab' => $kind === 'assignment' ? 'assignments' : 'modules'], false),
            (bool) config('notifications.email_students'),
        );
    }

    private function deliverActivity(Collection $users, string $title, string $body, string $path, bool $email): void
    {
        foreach ($users as $user) {
            try {
                $user->notify(new CourseActivityNotification($title, $body, $path, $email));
            } catch (\Throwable $exception) {
                Log::warning('Activity notification delivery failed', ['user_id' => $user->id, 'exception' => $exception::class]);
            }
        }
    }

    /**
     * Notify everyone concerned by a change to a live class.
     *
     * A live class always belongs to a course, so a single change concerns
     * three audiences:
     *   - administrators, who are responsible for the schedule
     *   - the instructor who owns the course, when an admin made the change
     *   - students who are actively enrolled on the course
     *
     * The actor is never notified about their own action. Each audience is
     * resolved and delivered independently so that a problem with one of them
     * can never stop the others, and can never prevent the live class itself
     * from being saved, rescheduled or cancelled.
     */
    public function liveClassChanged(CourseLiveClass $liveClass, string $action, ?User $actor = null): void
    {
        try {
            $course = $liveClass->course;

            if (! $course) {
                return;
            }

            $payload = $this->payload($liveClass, $course, $action, $actor);

            $this->deliver('admins', fn () => $this->adminsFor($actor), $payload);
            $this->deliver('instructors', fn () => $this->instructorsFor($course, $actor?->id), $payload);
            $this->deliver('students', fn () => $this->studentsFor($liveClass->course_id, $actor?->id), $payload);
        } catch (\Throwable $e) {
            Log::warning('Live class notification could not be built: '.$e->getMessage());
        }
    }

    /**
     * Resolve and notify a single audience, isolating any failure.
     */
    private function deliver(string $audience, callable $resolve, array $payload): void
    {
        try {
            $recipients = $resolve();

            if ($recipients->isEmpty()) {
                return;
            }

            // Student mail is synchronous, so it is only attempted while the
            // cohort is small enough to stay fast AND the environment explicitly
            // allows student email. Everyone still receives the in-app
            // notification regardless of the size of the cohort.
            $emailOverride = null;
            if ($audience === 'students') {
                $allowed = (bool) config('notifications.email_students');
                $withinLimit = $recipients->count() <= (int) config('notifications.student_email_limit');

                $emailOverride = $allowed && $withinLimit;
            }

            /*
             * Sent one recipient at a time, with a fresh notification instance
             * per recipient.
             *
             * A single `Notification::send($collection, ...)` aborts the whole
             * loop on the first recipient whose channel throws, so everyone
             * after that point silently received nothing. One bad mailbox could
             * therefore cost the rest of the audience their in-app notification
             * as well, which is the opposite of the isolation this class
             * promises. The database channel is still written first for each
             * recipient, so a mail failure never costs someone their in-app row.
             *
             * This is a synchronous send on a rare, staff-triggered action, so
             * the extra queries are not worth trading correctness for.
             */
            $failed = 0;

            foreach ($recipients as $recipient) {
                try {
                    Notification::send($recipient, new LiveClassNotification($payload, $emailOverride));
                } catch (\Throwable $e) {
                    $failed++;

                    Log::warning(sprintf(
                        'Live class notification delivery failed for %s to user #%s: %s',
                        $audience,
                        $recipient->getKey(),
                        $e->getMessage()
                    ));
                }
            }

            if ($failed > 0) {
                Log::warning(sprintf(
                    'Live class notification: %d of %d %s recipients failed to deliver.',
                    $failed,
                    $recipients->count(),
                    $audience
                ));
            }
        } catch (\Throwable $e) {
            Log::warning("Live class notification failed for {$audience}: ".$e->getMessage());
        }
    }

    /**
     * Build the notification payload.
     *
     * @return array<string, mixed>
     */
    private function payload(CourseLiveClass $liveClass, Course $course, string $action, ?User $actor): array
    {
        return [
            'action' => $action,
            'topic' => (string) $liveClass->class_topic,
            'course_title' => (string) $course->title,
            'course_id' => (int) $course->id,
            'live_class_id' => (int) $liveClass->id,
            'start_at' => $liveClass->class_date_and_time
                ? $liveClass->class_date_and_time->format('d M Y, g:i a')
                : '',
            'actor' => $actor?->name ?? 'An administrator',
            'course_slug' => (string) $course->slug,
            'note' => $liveClass->class_note,
        ];
    }

    /**
     * Every administrator except the one who made the change.
     *
     * @return Collection<int, User>
     */
    private function adminsFor(?User $actor): Collection
    {
        return User::admins()->active()
            ->where('id', '!=', $actor?->id ?? 0)
            ->get();
    }

    /**
     * The instructor who owns the course, resolved to their user account.
     *
     * @return Collection<int, User>
     */
    private function instructorsFor(Course $course, ?int $actorId): Collection
    {
        $userId = $course->instructor?->user_id;

        if (! $userId || $userId === $actorId) {
            return collect();
        }

        return User::instructors()->active()
            ->where('id', $userId)
            ->get();
    }

    /**
     * Students with an active enrollment on the course.
     *
     * The base model applies a global created_at ordering, which MySQL refuses
     * to combine with a SQL DISTINCT, so duplicates are collapsed in PHP.
     *
     * @return Collection<int, User>
     */
    private function studentsFor(int $courseId, ?int $actorId): Collection
    {
        $studentIds = CourseEnrollment::active()
            ->ofCourse($courseId)
            ->where('user_id', '!=', $actorId ?? 0)
            ->pluck('user_id')
            ->unique()
            ->values();

        if ($studentIds->isEmpty()) {
            return collect();
        }

        return User::students()->active()
            ->whereIn('id', $studentIds)
            ->get();
    }
}
