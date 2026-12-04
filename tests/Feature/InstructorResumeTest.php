<?php

use App\Models\Instructor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('takes a newly registered student through email verification, PDF upload, search, approval and instructor sign-in', function () {
    Storage::fake('public');
    config(['mail.default' => 'array']);
    $this->withoutMiddleware(\App\Http\Middleware\SystemCollaborative::class);
    $this->withoutMiddleware(\App\Http\Middleware\SmtpConfig::class);
    $admin = User::factory()->create(['role' => 'admin']);
    $email = 'new-instructor@example.test';
    $password = 'TestingOnly123!';
    $this->post(route('register.store'), [
        'name' => 'New Instructor Applicant', 'email' => $email,
        'password' => $password, 'password_confirmation' => $password, 'recaptcha_status' => false,
    ])->assertRedirect(route('student.index', ['tab' => 'courses']));
    $student = User::where('email', $email)->firstOrFail();
    expect($student->role)->toBe('student');
    $verify = \Illuminate\Support\Facades\URL::temporarySignedRoute('verify-email.verify', now()->addMinutes(15), [
        'id' => $student->id, 'hash' => sha1($email),
    ]);
    $this->get($verify)->assertRedirect();
    expect($student->fresh()->hasVerifiedEmail())->toBeTrue();
    $payload = ['user_id' => $student->id, 'designation' => 'Teacher', 'skills' => ['Mathematics'],
        'biography' => 'I would like to teach mathematics and support learners in the classroom.'];
    $file = fn () => UploadedFile::fake()->createWithContent('Teaching resume.pdf', "%PDF-1.4\n%%EOF");
    $this->post(route('become-instructor.store'), $payload + ['resume' => $file()])->assertSessionHasNoErrors();
    $application = Instructor::where('user_id', $student->id)->firstOrFail();
    expect($application->status)->toBe('pending');
    $this->post(route('become-instructor.store'), $payload + ['resume' => $file()])->assertSessionHasErrors('resume');
    expect(Instructor::where('user_id', $student->id)->count())->toBe(1);
    $queue = route('instructors.applications', ['instructors_search' => " $email "]);
    $this->actingAs($admin)->get($queue)->assertOk()
        ->assertInertia(fn ($page) => $page->where('applications.data.0.user.email', $email));
    $this->getJson(route('instructors.resume-preview', $application))->assertOk()
        ->assertJsonPath('pdf', base64_encode("%PDF-1.4\n%%EOF"));
    $this->from($queue)->put(route('instructors.status', $application), ['status' => 'approved'])->assertSessionHas('success');
    $this->get($queue)->assertInertia(fn ($page) => $page->has('applications.data', 0));
    $this->post(route('logout'));
    $this->post(route('login.store'), ['email' => $email, 'password' => $password, 'recaptcha_status' => false])
        ->assertRedirect(route('dashboard'));
    $this->get(route('dashboard'))->assertOk();
});

it('serves an uploaded résumé to an administrator and reports a missing file clearly', function () {
    Storage::fake('public');
    $this->withoutMiddleware(\App\Http\Middleware\SystemCollaborative::class);
    $student = User::factory()->create(['role' => 'student']);
    $admin = User::factory()->create(['role' => 'admin']);
    $application = Instructor::create([
        'user_id' => $student->id,
        'skills' => '[]',
        'designation' => 'Teacher',
        'biography' => 'Application for a teaching role.',
        'status' => 'pending',
        'resume' => 'https://old-storage.example.test/files/1/resume.pdf',
    ]);
    $media = $student->addMedia(UploadedFile::fake()->createWithContent('resume.pdf', "%PDF-1.4\n%%EOF"))
        ->withCustomProperties(['name' => 'resume'])
        ->toMediaCollection('default', 'public');
    $url = route('instructors.resume', [$application, 'pdf']);

    $this->actingAs($student)->get($url)->assertRedirect();
    $this->actingAs($admin)->get($url)->assertOk()->assertHeader('Content-Type', 'application/pdf');
    $this->get(route('instructors.applications'))
        ->assertOk()->assertInertia(fn ($page) => $page
            ->where('applications.data.0.resume', route('instructors.resume', [$application, 'pdf'], false))
            ->missing('applications.data.0.user.media'));
    $this->getJson(route('instructors.resume-preview', $application))
        ->assertOk()->assertJsonPath('pdf', base64_encode("%PDF-1.4\n%%EOF"));

    Storage::disk('public')->delete($media->getPathRelativeToRoot());
    $this->get($url)->assertGone()->assertSee('Ask the applicant to upload it again');
});

it('keeps pending records visible regardless of account role and confirms approval to both recipients', function () {
    $this->withoutMiddleware(\App\Http\Middleware\SystemCollaborative::class);
    $this->withoutMiddleware(\App\Http\Middleware\SmtpConfig::class);
    config(['mail.default' => 'array']);
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student']);
    $application = Instructor::create([
        'user_id' => $student->id, 'designation' => 'Teacher', 'biography' => 'Application for teaching.',
        'skills' => [], 'resume' => '', 'status' => 'pending',
    ]);
    Instructor::create([
        'user_id' => $admin->id, 'designation' => 'Teacher', 'biography' => 'Another teaching application.',
        'skills' => [], 'resume' => '', 'status' => 'pending',
    ]);
    $list = route('instructors.applications');
    $this->actingAs($admin)->get($list)->assertInertia(fn ($page) => $page->has('applications.data', 2));
    $this->from($list)->put(route('instructors.status', $application), ['status' => 'approved'])
        ->assertRedirect($list)->assertSessionHas('success', 'Instructor application marked approved.')
        ->assertSessionMissing('warning');
    expect($application->fresh()->status)->toBe('approved')
        ->and($student->fresh()->role)->toBe('instructor')
        ->and($student->notifications()->count())->toBe(1)
        ->and($admin->notifications()->count())->toBe(1);
    $addresses = \Illuminate\Support\Facades\Mail::mailer('array')->getSymfonyTransport()->messages()
        ->map(fn ($mail) => $mail->getOriginalMessage()->getTo()[0]->getAddress());
    expect($addresses->all())->toEqualCanonicalizing([$student->email, $admin->email]);
    $this->get($list)->assertInertia(fn ($page) => $page->has('applications.data', 1)
        ->where('applications.data.0.user_id', $admin->id));
});
