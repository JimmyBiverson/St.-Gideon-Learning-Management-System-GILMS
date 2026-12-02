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
