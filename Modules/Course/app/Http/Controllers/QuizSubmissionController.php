<?php

namespace Modules\Course\Http\Controllers;

use App\Http\Controllers\Controller;
use Modules\Course\Http\Middleware\Concerns\ChecksCourseAccess;
use Modules\Course\Http\Requests\StoreQuizSubmissionRequest;
use Modules\Course\Models\SectionQuiz;
use Modules\Course\Models\WatchHistory;
use Modules\Course\Services\CoursePlayerService;
use Modules\Course\Services\SectionQuizService;

class QuizSubmissionController extends Controller
{
    use ChecksCourseAccess;
    public function __construct(
        private SectionQuizService $quizService,
    ) {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreQuizSubmissionRequest $request, CoursePlayerService $player)
    {
        $data = $request->validated();
        $quiz = SectionQuiz::findOrFail($data['section_quiz_id']);
        abort_unless($this->userHasCourseAccess($request->user(), $quiz->course), 403);
        $submission = $this->quizService->quizSubmission($data);

        if (! $submission) {
            return back()->with('error', 'You have done your retake attempts');
        }

        if ($submission->is_passed && $history = WatchHistory::where('user_id', $request->user()->id)->where('course_id', $quiz->course_id)->first()) {
            $player->recordCompletion($history, 'quiz', $quiz->id);
        }

        return back()->with('success', 'Quiz submitted successfully');
    }
}
