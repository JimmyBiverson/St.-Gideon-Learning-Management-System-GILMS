<?php

namespace Modules\Course\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Modules\Course\Models\CourseSection;
use Modules\Course\Models\SectionLesson;
use Modules\Course\Models\WatchHistory;
use Modules\Course\Services\CoursePlayerService;
use Modules\Course\Services\CourseReviewService;
use Modules\Course\Services\CourseSectionService;
use Modules\Course\Services\CourseService;
use Modules\Course\Services\ZoomLiveService;

class PlayerController extends Controller
{
    public function __construct(
        protected CourseService $courseService,
        protected CoursePlayerService $coursePlay,
        protected CourseSectionService $sectionService,
        protected CourseReviewService $reviewService,
        protected ZoomLiveService $zoomLiveService,
    ) {}

    public function intWatchHistory(Request $request)
    {
        $user = Auth::user();
        $watchHistory = $this->sectionService->initWatchHistory($request->course_id, 'lesson', $user->id);

        return redirect()->route('course.play.start', [
            'type' => $watchHistory->current_watching_type,
            'watch_history' => $watchHistory->id,
            'lesson_id' => $watchHistory->current_watching_id,
        ]);
    }

    public function course_player(Request $request, string $type, WatchHistory $watch_history, string $lesson_id)
    {
        $user = Auth::user();
        abort_unless($watch_history->user_id === $user->id || $user->role === 'admin', 403);
        abort_unless(in_array($type, ['lesson', 'quiz'], true), 404);

        $course = $this->courseService->getPlayCourseById($watch_history->course_id, $user);
        abort_if($course === null, 404);

        $watching = $this->coursePlay->getWatchingLesson($lesson_id, $type);
        abort_if($watching === null || (int) $watching->course_id !== (int) $course->id, 404);

        $section_id = $watching->course_section_id;
        $reviews = $this->reviewService->getReviews(array_merge($request->all(), [
            'select' => 'id,user_id,rating,review,created_at',
            'relations' => ['user:id,name,photo'],
            'course_id' => $course->id,
            'paginate' => true,
        ]));
        $userReview = $this->reviewService->userReview($course->id, $user->id);
        $totalReviews = $this->reviewService->totalReviews($course->id);
        $zoomConfig = $this->zoomLiveService->clientCapabilities();

        $section = null;
        $totalContent = 0;

        /** @var CourseSection $courseSection */
        foreach ($course->sections as $courseSection) {
            $totalContent += count($courseSection->section_lessons) + count($courseSection->section_quizzes);

            // The curriculum sidebar only needs lesson_type for its icon —
            // never leak a video lesson's source (public URL or opaque
            // upload reference) for lessons that aren't the one being
            // watched right now.
            foreach ($courseSection->section_lessons as $sectionLesson) {
                if ($sectionLesson->lesson_type === 'video') {
                    $sectionLesson->setAttribute('lesson_src', null);
                }
            }

            if ($courseSection->id == $section_id) {
                $section = $courseSection;
            }
        }

        $watchHistory = $this->coursePlay->watchHistory($course, $lesson_id, $type, $user->id);

        if ($type === 'lesson' && $watching instanceof SectionLesson) {
            $sessionKey = "lesson_playback.{$watchHistory->id}";
            if ((int) $request->session()->get($sessionKey.'.lesson') !== $watching->id) {
                $request->session()->put($sessionKey, ['lesson' => $watching->id, 'started' => now()->timestamp]);
            }
        }

        return Inertia::render('Course/course-player/index', [
            'type' => $type,
            'course' => $course,
            'section' => $section,
            'reviews' => $reviews,
            'watching' => $watching,
            'totalContent' => $totalContent,
            'watchHistory' => $watchHistory,
            'userReview' => $userReview,
            'totalReviews' => $totalReviews,
            'zoomConfig' => $zoomConfig,
        ]);
    }

    public function complete_lesson(Request $request, WatchHistory $watch_history, SectionLesson $lesson)
    {
        abort_unless($watch_history->user_id === $request->user()->id, 403);
        abort_unless($lesson->course_id === $watch_history->course_id, 404);
        abort_unless($watch_history->current_watching_type === 'lesson' && (int) $watch_history->current_watching_id === $lesson->id, 409);

        if (in_array($lesson->lesson_type, ['video', 'video_url'], true)) {
            $data = $request->validate([
                'duration' => ['required', 'numeric', 'min:0.1', 'max:86400'],
                'played' => ['required', 'numeric', 'min:0', 'max:86400'],
            ]);
            $session = $request->session()->get("lesson_playback.{$watch_history->id}", []);
            $durationParts = explode(':', (string) $lesson->duration);
            $configuredSeconds = array_reduce($durationParts, fn ($total, $part) => $total * 60 + (float) $part, 0);
            $duration = max($configuredSeconds, (float) $data['duration']);
            $elapsed = now()->timestamp - ($session['started'] ?? now()->timestamp);
            if (($session['lesson'] ?? null) !== $lesson->id || (float) $data['played'] < $duration * 0.9 || $elapsed < max(1, $duration / 2 - 2)) {
                return back()->withErrors(['lesson_completion' => 'Watch the lesson through to the end to record your progress.']);
            }
        }

        $history = $this->coursePlay->recordCompletion($watch_history, 'lesson', $lesson->id);
        if ($history->next_watching_id) {
            return redirect()->route('course.play.start', [
                'type' => $history->next_watching_type,
                'watch_history' => $history->id,
                'lesson_id' => $history->next_watching_id,
            ]);
        }

        return back()->with('success', $history->completion_date ? 'Course completed successfully.' : 'Lesson completed.');
    }

    public function finish_course(WatchHistory $watch_history)
    {
        abort_unless(Auth::id() === $watch_history->user_id, 403);
        $progress = $this->coursePlay->calculateCompletion($watch_history->course, $watch_history);
        if (! $progress['total_items'] || $progress['completed_items'] < $progress['total_items']) {
            return back()->with('error', 'Complete the remaining lessons and quizzes to finish this course.');
        }
        $watch_history->completion_date ??= now();
        $watch_history->save();

        return back()->with('success', 'Course completed successfully.');
    }
}
