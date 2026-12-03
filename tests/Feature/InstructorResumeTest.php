<?php

use App\Models\Instructor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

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
