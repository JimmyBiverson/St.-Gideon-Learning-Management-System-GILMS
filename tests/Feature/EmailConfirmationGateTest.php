<?php

use App\Models\Instructor;
use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Socialite\Facades\Socialite;
use Modules\Course\Models\Course;
use Modules\Course\Models\CourseCategory;
use Modules\Exam\Models\Exam;
use Modules\Exam\Models\ExamCategory;

uses(RefreshDatabase::class);

it('requires the emailed confirmation before registration can reach a dashboard or enroll', function () {
    config(['mail.default' => 'array']);
    Notification::fake();
    $password = 'ExamplePassword123!';
    $email = 'pending-learner@example.test';
    $dashboard = route('student.index', ['tab' => 'courses']);

    $this->post(route('register.store'), [
        'name' => 'Pending learner', 'email' => $email, 'password' => $password,
        'password_confirmation' => $password, 'recaptcha_status' => false,
    ])->assertRedirect(route('verify-email.index'));
    $student = User::where('email', $email)->sole();
    expect($student->hasVerifiedEmail())->toBeFalse();
    Notification::assertSentTo($student, VerifyEmailNotification::class);

    $instructor = Instructor::create([
        'user_id' => User::factory()->create(['role' => 'instructor'])->id,
        'skills' => [], 'biography' => '', 'resume' => '', 'designation' => 'Teacher',
        'status' => 'approved', 'payout_methods' => [],
    ]);
    $courseCategory = CourseCategory::create(['title' => 'Science', 'slug' => 'verification-course', 'status' => true]);
    $examCategory = ExamCategory::create(['title' => 'Science', 'slug' => 'verification-exam', 'icon' => 'book-open', 'status' => true]);
    $course = Course::create([
        'title' => 'Science', 'slug' => 'verification-science', 'course_type' => 'general', 'status' => 'approved',
        'level' => 'beginner', 'short_description' => 'Science course', 'instructor_id' => $instructor->id,
        'course_category_id' => $courseCategory->id, 'pricing_type' => 'free', 'expiry_type' => 'lifetime',
    ]);
    $exam = Exam::create([
        'title' => 'Science', 'slug' => 'verification-science-exam', 'status' => 'published', 'level' => 'beginner',
        'instructor_id' => $instructor->id, 'exam_category_id' => $examCategory->id, 'pricing_type' => 'free',
        'duration_hours' => 0, 'duration_minutes' => 30, 'pass_mark' => 50, 'total_marks' => 100, 'max_attempts' => 2,
    ]);
    $enrollments = [
        'course-enrollments.store' => ['course_id' => $course->id],
        'exam-enrollments.store' => ['exam_id' => $exam->id],
    ];
    $registration = ['user_id' => $student->id, 'enrollment_type' => 'free'];

    $this->get(route('verify-email.index'))->assertOk();
    $this->get($dashboard)->assertRedirect(route('verify-email.index'));
    foreach ($enrollments as $route => $item) {
        $this->postJson(route($route), $registration + $item)->assertForbidden()->assertJsonPath('message', 'Your email address is not verified.');
    }
    foreach (['payments.eps.payment', 'sslcommerz.payment'] as $route) {
        $this->postJson(route($route), [])->assertForbidden()->assertJsonPath('message', 'Your email address is not verified.');
    }
    $this->assertDatabaseCount('course_enrollments', 0);
    $this->assertDatabaseCount('exam_enrollments', 0);
    $this->from(route('verify-email.index'))->post(route('verification.send'))->assertSessionHas('status', 'verification-link-sent');
    $notification = Notification::sent($student, VerifyEmailNotification::class)->last();
    $verificationUrl = $notification->toMail($student)->viewData['url'];
    $this->get($verificationUrl.'&tampered=1')->assertForbidden();
    expect($student->fresh()->hasVerifiedEmail())->toBeFalse();

    // A mail app can open the link in a separate browser where the user is signed out.
    $this->post(route('logout'))->assertRedirect('/');
    $this->get($verificationUrl)->assertRedirect(route('login.index'));
    $this->post(route('login.store'), ['email' => $email, 'password' => $password, 'recaptcha_status' => false])
        ->assertRedirect($verificationUrl);
    $this->get($verificationUrl)->assertRedirect($dashboard.'?verified=1');
    expect($student->fresh()->hasVerifiedEmail())->toBeTrue();
    $this->get($dashboard)->assertOk();
    $other = User::factory()->unverified()->create(['role' => 'student']);
    foreach ($enrollments as $route => $item) {
        $this->postJson(route($route), ['user_id' => $other->id] + $registration + $item)->assertForbidden();
        $this->from($dashboard)->post(route($route), $registration + $item)->assertSessionHas('success');
    }
    $this->assertDatabaseHas('course_enrollments', ['course_id' => $course->id, 'user_id' => $student->id]);
    $this->assertDatabaseHas('exam_enrollments', ['exam_id' => $exam->id, 'user_id' => $student->id]);
});

it('applies the same gate to staff dashboards and all four academic workspaces', function () {
    $admin = User::factory()->unverified()->create(['role' => 'admin', 'status' => 1]);
    $this->actingAs($admin);
    foreach (['dashboard', 'school-academics.index', 'school-academics.rosters.index', 'school-academics.reports.index', 'institution-access.index'] as $name) {
        $this->get(route($name))->assertRedirect(route('verify-email.index'));
    }

    $instructor = User::factory()->unverified()->create(['role' => 'instructor', 'status' => 1]);
    $this->actingAs($instructor)->get(route('dashboard'))->assertRedirect(route('verify-email.index'));
});

it('sends a confirmation email to a new Google account before giving it a dashboard', function () {
    Notification::fake();
    $googleUser = (object) ['id' => 'google-demo-1', 'name' => 'Google learner',
        'email' => 'google-learner@example.test', 'avatar' => null];
    $provider = Mockery::mock();
    $provider->shouldReceive('user')->once()->andReturn($googleUser);
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get(route('google-auth.callback'))->assertRedirect(route('verify-email.index'));
    $student = User::where('email', $googleUser->email)->sole();
    expect($student->hasVerifiedEmail())->toBeFalse();
    Notification::assertSentTo($student, VerifyEmailNotification::class);
    $this->get(route('student.index', ['tab' => 'courses']))->assertRedirect(route('verify-email.index'));
});
