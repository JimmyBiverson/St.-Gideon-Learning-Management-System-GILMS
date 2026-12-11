<?php

use App\Models\Instructor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Course\Models\AssignmentSubmission;
use Modules\Course\Models\Course;
use Modules\Course\Models\CourseAssignment;
use Modules\Course\Models\CourseCategory;
use Modules\Course\Models\CourseEnrollment;
use Modules\Course\Models\WatchHistory;
use Tests\TestCase;

uses(RefreshDatabase::class);

beforeEach(function () {
    Storage::fake('local');

    $teacherUser = User::factory()->create(['role' => 'instructor']);
    $teacher = Instructor::query()->create([
        'user_id' => $teacherUser->id,
        'skills' => [],
        'biography' => '',
        'resume' => '',
        'designation' => 'Teacher',
        'status' => 'approved',
        'payout_methods' => [],
    ]);
    $teacherUser->update(['instructor_id' => $teacher->id]);

    $category = CourseCategory::query()->create([
        'title' => 'Assessment tests',
        'slug' => 'assessment-tests',
        'status' => true,
    ]);
    $course = Course::query()->create([
        'title' => 'Assignment upload test',
        'slug' => 'assignment-upload-test',
        'course_type' => 'general',
        'status' => 'approved',
        'level' => 'beginner',
        'short_description' => 'Test course',
        'instructor_id' => $teacher->id,
        'course_category_id' => $category->id,
    ]);
    $this->assignment = CourseAssignment::query()->create([
        'title' => 'Upload work',
        'total_mark' => 100,
        'pass_mark' => 50,
        'retake' => 2,
        'course_id' => $course->id,
    ]);
    $this->student = User::factory()->create(['role' => 'student']);
    $this->otherStudent = User::factory()->create(['role' => 'student']);
    CourseEnrollment::query()->create([
        'user_id' => $this->student->id,
        'course_id' => $course->id,
        'enrollment_type' => 'lifetime',
        'entry_date' => now(),
    ]);

    $this->course = $course;
    $this->teacher = $teacherUser;
});

it('scopes the teaching dashboard and its enrollment graph to the assigned instructor', function () {
    $dashboard = app(\App\Services\DashboardService::class);
    $owned = $dashboard->getDashboard($this->teacher, now()->year);
    $unassigned = $dashboard->getDashboard(User::factory()->create(['role' => 'instructor']), now()->year);

    expect($owned['statistics']['enrollments'])->toBe(1)
        ->and(collect($owned['enrollmentActivity'])->sum('value'))->toBe(1)
        ->and($unassigned['statistics']['courses'])->toBe(0)
        ->and(collect($unassigned['enrollmentActivity'])->sum('value'))->toBe(0);
});

it('creates a subject with an optional teaching document and serves it to an enrolled student', function () {
    $this->actingAs($this->teacher);
    $course = app(\Modules\Course\Services\CourseService::class)->createCourse([
        'instructor_id' => $this->teacher->instructor_id,
        'course_category_id' => $this->course->course_category_id,
        'status' => 'draft',
        'level' => 'beginner',
        'short_description' => 'Term work',
        'title' => 'Science handout',
        'learning_document' => UploadedFile::fake()->createWithContent('Term work.pdf', "%PDF-1.4\n%%EOF"),
    ]);
    $lesson = $course->sections()->firstOrFail()->section_lessons()->firstOrFail();
    $this->get($lesson->lesson_src)->assertOk()->assertHeader('Content-Type', 'application/pdf');
    $this->actingAs($this->student)->get($lesson->lesson_src)->assertForbidden();
    CourseEnrollment::create(['course_id' => $course->id, 'user_id' => $this->student->id, 'enrollment_type' => 'free', 'entry_date' => now()]);
    $this->get($lesson->lesson_src)->assertOk();
    $this->get($lesson->lesson_src.'?download=1')->assertDownload('Term-work.pdf');
});

it('requires a finished document upload and opens it through the enrolled lesson even without a public upload URL', function () {
    $section = $this->course->sections()->create(['title' => 'Handouts']);
    $payload = ['title' => 'Term paper', 'course_id' => $this->course->id,
        'course_section_id' => $section->id, 'lesson_type' => 'document'];
    $this->actingAs($this->teacher)->post(route('lesson.store'), $payload)
        ->assertSessionHasErrors('chunked_upload_id_new');
    expect($section->section_lessons()->exists())->toBeFalse();

    $filename = 'Term paper.pdf';
    $content = "%PDF-1.4\n%%EOF";
    Storage::fake('public');
    $metadata = ['filename' => $filename, 'mimetype' => 'application/pdf'];
    $uploadId = $this->postJson(route('chunked.upload.initialize'), $metadata + [
        'storage' => 'local', 'filetype' => 'document', 'filesize' => strlen($content) / 1024, 'total_chunks' => 1,
    ])->assertOk()->json('upload_id');
    $this->postJson(route('chunked.upload.chunk', $uploadId), $metadata + [
        'chunk_data' => 'data:application/pdf;base64,'.base64_encode($content), 'part_number' => 1,
    ])->assertOk();
    $this->postJson(route('chunked.upload.complete', $uploadId))->assertOk();
    $upload = \App\Models\ChunkedUpload::findOrFail($uploadId);
    $upload->update(['file_url' => null]);
    $this->post(route('lesson.store'), $payload + ['chunked_upload_id_new' => $upload->id])->assertSessionHasNoErrors();
    $lesson = $section->section_lessons()->sole();
    $url = route('lessons.document', [$lesson, $filename], false);
    $this->actingAs($this->student);
    $watching = app(\Modules\Course\Services\CoursePlayerService::class)->getWatchingLesson((string) $lesson->id, 'lesson');
    expect($watching->lesson_src)->toBe($url)->and($watching->document_filename)->toBe($filename);
    $this->get($url)->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($this->get($url.'?download=1')->assertDownload($filename)->streamedContent())->toBe($content);
    $this->actingAs($this->otherStudent)->get($url)->assertForbidden();
    $this->actingAs($this->student)->get(route('lessons.document', [$lesson, 'some-other.pdf']))->assertNotFound();
});

it('shows topic notes and serves their downloads only to enrolled learners and course staff', function () {
    if (\DB::getDriverName() === 'sqlite') {
        \DB::connection()->getPdo()->sqliteCreateFunction('TIME_TO_SEC', function (?string $duration): int {
            [$hours, $minutes, $seconds] = array_pad(explode(':', $duration ?? ''), 3, 0);

            return (int) $hours * 3600 + (int) $minutes * 60 + (int) $seconds;
        }, 1);
    }
    $this->course->update(['mode' => 'public']);
    Storage::fake('public');
    Storage::disk('public')->put('lessons/notes.txt', 'Attached notes');
    $lesson = $this->course->sections()->create(['title' => 'Week 1'])->section_lessons()->create([
        'title' => 'Photosynthesis', 'course_id' => $this->course->id,
        'lesson_type' => 'text', 'lesson_src' => '<p>Plants use light.</p>', 'status' => 1,
    ]);
    $resource = $lesson->resources()->create(['title' => 'Worksheet', 'type' => 'file', 'resource' => '/storage/lessons/notes.txt']);
    $details = route('course.details', [$this->course->slug, $this->course->id]);
    $text = route('lessons.notes.text', $lesson);
    $file = route('lessons.notes.resource', $resource);

    $this->actingAs($this->otherStudent)->get($details)->assertInertia(fn ($page) => $page->where('topicNotes', null));
    $this->get($text)->assertForbidden();
    $this->get($file)->assertForbidden();
    $this->actingAs($this->student)->get($details)->assertInertia(fn ($page) => $page
        ->where('topicNotes.0.topics.0.text', '<p>Plants use light.</p>')
        ->where('topicNotes.0.topics.0.files.0.title', 'Worksheet'));
    expect($this->get($text)->assertDownload('topic-'.$lesson->id.'-notes.txt')->streamedContent())->toBe('Plants use light.');
    $this->get($file)->assertDownload('notes.txt');
});

it('accepts and serves a profile photo above the old upload limit', function () {
    Storage::fake('public');
    $this->actingAs($this->student)->post(route('student.profile.update'), [
        'name' => $this->student->name,
        'photo' => UploadedFile::fake()->image('profile.png')->size(5500),
    ])->assertSessionHasNoErrors();

    $photo = $this->student->refresh()->getMedia('*', ['name' => 'profile'])->firstOrFail();
    Storage::disk('public')->assertExists($photo->getPathRelativeToRoot());
    $this->get('/storage/'.$photo->id.'/'.$photo->file_name)->assertOk()->assertHeader('Content-Type', 'image/png');
});

it('grades a partial quiz against all questions and enforces its retake limit', function () {
    $section = $this->course->sections()->create(['title' => 'Assessment']);
    $quiz = $section->section_quizzes()->create([
        'title' => 'Science', 'duration' => '00:05:00', 'total_mark' => 100,
        'pass_mark' => 60, 'retake' => 1, 'course_id' => $this->course->id,
    ]);
    foreach (['One', 'Two'] as $title) {
        $question = $quiz->quiz_questions()->create(['title' => $title, 'type' => 'single', 'answer' => json_encode(['A'])]);
    }
    $answers = ['section_quiz_id' => $quiz->id, 'user_id' => $this->student->id, 'answers' => [['question_id' => $question->id, 'answer' => ['A']]]];
    $this->actingAs($this->student)->post(route('quiz-submissions.store'), $answers)->assertSessionHasNoErrors();
    expect((int) $quiz->quiz_submissions()->firstOrFail()->total_marks)->toBe(50);
    $this->post(route('quiz-submissions.store'), $answers)->assertSessionHas('error');
});

it('opens the course certificate tab through a legacy certificate link', function () {
    $this->actingAs($this->student)->get(route('certificate.show', $this->course->id))
        ->assertRedirect(route('student.course.show', [$this->course->id, 'certificate']));
});

it('opens a scheduled class for an enrolled learner before their first lesson', function () {
    $zoom = Mockery::mock(\Modules\Course\Services\ZoomLiveService::class);
    $zoom->zoomConfig = array_fill_keys(['zoom_client_id', 'zoom_client_secret', 'zoom_account_id', 'zoom_account_email'], 'test');
    $zoom->shouldReceive('createZoomLive')->once()->andReturn(json_encode(['id' => '123456789']));
    $this->app->instance(\Modules\Course\Services\ZoomLiveService::class, $zoom);
    $this->actingAs($this->teacher)->post(route('live-classes.store'), [
        'course_id' => $this->course->id, 'class_topic' => 'Science', 'class_date_and_time' => now()->addDay()->toDateTimeString(),
    ])->assertSessionHasNoErrors();
    $class = \Modules\Course\Models\CourseLiveClass::where('course_id', $this->course->id)->firstOrFail();
    $this->actingAs($this->student)->get(route('live-class.start', $class))
        ->assertOk()->assertInertia(fn ($page) => $page->component('Course/course-player/live-class/zoom-live-class', false)->where('watchHistory', null));
});

it('records completion only after each lesson is completed and skips never grant progress', function () {
    $section = $this->course->sections()->create(['title' => 'Practice']);
    foreach (['Introduction', 'Practice'] as $title) {
        $lessons[] = $section->section_lessons()->create(['title' => $title, 'lesson_type' => 'text', 'course_id' => $this->course->id]);
    }
    $history = WatchHistory::create(['user_id' => $this->student->id, 'course_id' => $this->course->id, 'current_section_id' => $section->id,
        'current_watching_type' => 'lesson', 'current_watching_id' => $lessons[0]->id]);
    $this->actingAs($this->student)->post(route('course.play.finish', $history))->assertSessionHas('error');
    expect($history->fresh()->completion_date)->toBeNull();
    $this->get(route('course.play.start', ['lesson', $history, $lessons[1]]))->assertOk();
    expect($history->fresh()->completed_watching)->toBeEmpty();
    $this->post(route('course.play.lessons.complete', [$history, $lessons[1]]))->assertSessionHasNoErrors();
    expect($history->fresh()->completion_date)->toBeNull();
    $this->get(route('course.play.start', ['lesson', $history, $lessons[0]]))->assertOk();
    $this->post(route('course.play.lessons.complete', [$history, $lessons[0]]))
        ->assertRedirect(route('course.play.start', ['lesson', $history, $lessons[1]]));
    expect($history->fresh()->completion_date)->not->toBeNull();
});

it('requires playback progress for a video lesson before a certificate can unlock', function () {
    $section = $this->course->sections()->create(['title' => 'Video']);
    $lesson = $section->section_lessons()->create([
        'title' => 'Video lesson', 'lesson_type' => 'video_url', 'lesson_src' => 'https://www.youtube.com/watch?v=A7XrwQ6jTZs',
        'duration' => '00:01:00', 'course_id' => $this->course->id,
    ]);
    $history = WatchHistory::create(['user_id' => $this->student->id, 'course_id' => $this->course->id,
        'current_section_id' => $section->id, 'current_watching_type' => 'lesson', 'current_watching_id' => $lesson->id]);
    $this->actingAs($this->student)->get(route('course.play.start', ['lesson', $history, $lesson]))->assertOk();
    $path = route('course.play.lessons.complete', [$history, $lesson]);
    $this->post($path, ['duration' => 60, 'played' => 12])->assertSessionHasErrors('lesson_completion');
    expect($history->fresh()->completion_date)->toBeNull();
    $this->travel(60)->seconds();
    $this->post($path, ['duration' => 60, 'played' => 60])->assertSessionHasNoErrors();
    expect($history->fresh()->completion_date)->not->toBeNull();
});

it('notifies administrators when an instructor submits a course and enrolled learners when content is added', function () {
    $admin = User::factory()->create(['role' => 'admin', 'status' => 1]);
    $this->student->update(['status' => 1]);
    \Illuminate\Support\Facades\Notification::fake();
    $service = app(\Modules\Course\Services\CourseService::class);
    $this->actingAs($this->teacher);
    $service->updateCourse((string) $this->course->id, ['tab' => 'status', 'status' => 'pending']);
    \Illuminate\Support\Facades\Notification::assertSentTo($admin, \App\Notifications\CourseActivityNotification::class,
        fn ($notification, $channels) => $channels === ['database', 'mail']);
    $this->course->update(['status' => 'approved']);
    app(\App\Services\NotificationAudienceService::class)
        ->courseContentAdded($this->course, 'assignment', $this->assignment->title, $this->teacher);
    \Illuminate\Support\Facades\Notification::assertSentTo($this->student, \App\Notifications\CourseActivityNotification::class,
        fn ($notification, $channels) => $channels === ['database', 'mail']);
    \Illuminate\Support\Facades\Notification::assertNothingSentTo($this->otherStudent);
});

it('stores an uploaded assignment file and lets its student and course instructor download it', function () {
    $this->actingAs($this->student)
        ->post(route('assignment-submissions.store'), [
            'course_assignment_id' => $this->assignment->id,
            'comment' => 'My completed work',
            'attachment' => UploadedFile::fake()->createWithContent(
                'student-work.pdf',
                "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF",
            ),
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $submission = AssignmentSubmission::query()->firstOrFail();

    expect($submission->attachment_type)->toBe('file')
        ->and($submission->attachment_name)->toBe('student-work.pdf');

    Storage::disk('local')->assertExists($submission->attachment_path);

    $this->get(route('assignment-submissions.download', $submission->id))
        ->assertDownload('student-work.pdf');

    $this->actingAs($this->teacher)
        ->get(route('assignment-submissions.download', $submission->id))
        ->assertDownload('student-work.pdf');
    $this->get(route('assignment-submissions.download', [$submission, 'preview' => 1]))
        ->assertOk()->assertHeader('Content-Type', 'application/pdf')
        ->assertHeader('Content-Disposition', 'inline; filename=student-work.pdf');

    $this->actingAs($this->otherStudent)
        ->get(route('assignment-submissions.download', $submission->id))
        ->assertForbidden();

    $this->get(route('assignment-submissions.show', $submission->id))
        ->assertForbidden();

    $this->put(route('assignment-submissions.update', $submission->id), [
        'marks_obtained' => 80,
        'status' => 'graded',
    ])->assertForbidden();
});

it('accepts a text-only response and rejects an empty submission', function () {
    $this->actingAs($this->student)
        ->post(route('assignment-submissions.store'), [
            'course_assignment_id' => $this->assignment->id,
            'comment' => 'My written response',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(AssignmentSubmission::query()->firstOrFail()->comment)->toBe('My written response');

    $this->post(route('assignment-submissions.store'), [
        'course_assignment_id' => $this->assignment->id,
    ])
        ->assertSessionHasErrors('comment');
});

it('enforces attempt limits and course enrollment on the server', function () {
    $this->actingAs($this->student)
        ->post(route('assignment-submissions.store'), [
            'course_assignment_id' => $this->assignment->id,
            'comment' => 'First attempt',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $this->post(route('assignment-submissions.store'), [
        'course_assignment_id' => $this->assignment->id,
        'comment' => 'Second attempt',
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->post(route('assignment-submissions.store'), [
        'course_assignment_id' => $this->assignment->id,
        'comment' => 'Attempt beyond limit',
    ])->assertSessionHasErrors('course_assignment_id');

    $this->actingAs($this->otherStudent)
        ->post(route('assignment-submissions.store'), [
            'course_assignment_id' => $this->assignment->id,
            'comment' => 'Not enrolled',
        ])
        ->assertForbidden();
});

it('serves previously uploaded public-storage assignment files through the protected route', function () {
    Storage::fake('public');
    Storage::disk('public')->put('lessons/existing-work.pdf', 'existing assignment file');

    $submission = AssignmentSubmission::query()->create([
        'attachment_type' => 'file',
        'attachment_path' => 'https://old-host.example/storage/lessons/existing-work.pdf',
        'comment' => null,
        'user_id' => $this->student->id,
        'course_assignment_id' => $this->assignment->id,
    ]);

    $this->actingAs($this->student)
        ->get(route('assignment-submissions.download', $submission->id))
        ->assertDownload('existing-work.pdf');
});

it('returns a not found response when a course player lesson no longer exists', function () {
    $watchHistory = WatchHistory::query()->create([
        'user_id' => $this->student->id,
        'course_id' => $this->course->id,
        'current_section_id' => '1',
        'current_watching_id' => '999999',
        'current_watching_type' => 'lesson',
    ]);

    $this->actingAs($this->student)
        ->get(route('course.play.start', [
            'type' => 'lesson',
            'watch_history' => $watchHistory->id,
            'lesson_id' => '999999',
        ]))
        ->assertNotFound();
});
