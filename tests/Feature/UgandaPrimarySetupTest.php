<?php

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

it('adds the curriculum and official term dates without changing an existing term or duplicating classes', function () {
    $school = Institution::factory()->create(['name' => 'St. Gideon Junior School', 'academic_level' => 'primary']);
    $original = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => 'primary', 'name' => 'School pilot term',
        'starts_on' => '2026-12-05', 'ends_on' => '2026-12-31', 'fee_clearance_percentage' => 80,
    ]);
    foreach ([1, 2] as $attempt) {
        $this->artisan('gilms:prepare-uganda-primary', ['institution' => $school->id, '--apply' => true])->assertSuccessful();
    }
    $this->assertDatabaseCount('institution_academic_groups', 10);
    $this->assertDatabaseCount('institution_curriculum_subjects', 75);
    $this->assertDatabaseCount('academic_periods', 4);
    $this->assertDatabaseHas('academic_periods', ['id' => $original->id, 'name' => 'School pilot term', 'fee_clearance_percentage' => 80]);
});

it('opens the fictional sample for an administrator and renders edits through the same report layout', function () {
    $school = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = User::factory()->unverified()->create(['role' => 'admin', 'status' => 1]);
    $admin->institutionMemberships()->updateOrCreate(['institution_id' => $school->id], ['status' => 'active', 'is_default' => true]);
    $student = User::factory()->create(['role' => 'student', 'status' => 1]);
    $sample = route('student.reports.sample-document');
    $this->get($sample)->assertRedirect();
    $this->actingAs($admin)->get($sample)->assertRedirect(route('verify-email.index'));
    $path = route('school-academics.reports.template.preview');
    $this->actingAs($student)->get($path)->assertForbidden();
    $admin->forceFill(['email_verified_at' => now()])->save();
    $this->actingAs($admin)->get($sample)->assertOk()->assertSee('Sample Learner')->assertSee('459 / 500')->assertSee('MOT')->assertSee('EOT');
    $this->actingAs($admin)->post($path, [
        'name' => 'Term template', 'school_name' => 'Gideon test school', 'title' => 'Term review',
        'accent' => '#1245BD', 'show_grade_key' => true, 'show_teacher_comment' => true,
        'show_head_comment' => true, 'show_online' => true, 'logo' => UploadedFile::fake()->image('badge.png'),
    ])->assertOk()->assertSee('Term review')->assertSee('class="watermark"', false)->assertSee('459 / 500');
    expect($school->refresh()->report_template)->toBeNull();
});
