<?php

use App\Models\Institution;
use App\Models\Setting;
use App\Models\User;
use App\Services\AcademicTerminology;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('defaults to school terminology', function () {
    expect(app(AcademicTerminology::class)->labels())->toBe(['singular' => 'Subject', 'plural' => 'Subjects']);
});

it('persists terminology and invalidates cached labels without changing other settings', function (string $singular, string $plural) {
    $branding = Setting::create(['type' => 'system', 'title' => 'System', 'fields' => ['name' => 'My School']]);
    $service = app(AcademicTerminology::class);
    $service->labels();
    $service->save(compact('singular', 'plural'));

    expect($service->labels())->toBe(compact('singular', 'plural'))
        ->and($service->text('Add Subject; view courses; SUBJECTS'))->toBe('Add '.$singular.'; view '.strtolower($plural).'; '.strtoupper($plural))
        ->and($branding->fresh()->fields)->toBe(['name' => 'My School']);
})->with([
    ['Subject', 'Subjects'], ['Course', 'Courses'], ['Module', 'Modules'], ['Unit', 'Units'], ['Learning Path', 'Learning Paths'],
]);

it('changes only academic translation labels', function () {
    $service = app(AcademicTerminology::class);
    $service->save(['singular' => 'Module', 'plural' => 'Modules']);

    expect($service->translations(['course_title' => 'Subject title', 'email_subject' => 'Email subject', 'name' => 'Subject Smith']))
        ->toBe(['course_title' => 'Module title', 'email_subject' => 'Email subject', 'name' => 'Subject Smith']);
});

it('allows administrators to save terminology', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)->put(route('academic-terminology.update'), ['singular' => 'Unit', 'plural' => 'Units'])
        ->assertRedirect()->assertSessionHasNoErrors();

    expect(app(AcademicTerminology::class)->label(true))->toBe('Units');
});

it('rejects invalid terminology', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)->putJson(route('academic-terminology.update'), ['singular' => '<script>', 'plural' => ''])
        ->assertUnprocessable()->assertJsonValidationErrors(['singular', 'plural']);
});

it('does not allow students to change terminology', function () {
    $this->actingAs(User::factory()->create())->put(route('academic-terminology.update'), ['singular' => 'Unit', 'plural' => 'Units']);

    expect(Setting::where('type', 'academic_terminology')->exists())->toBeFalse();
});

it('keeps the institution level across updates from existing terminology clients', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $labels = ['singular' => 'Subject', 'plural' => 'Subjects'];
    foreach (['primary', 'secondary', 'tertiary'] as $level) {
        $this->put(route('academic-terminology.update'), $labels + ['level' => $level])->assertSessionHasNoErrors();
        $this->put(route('academic-terminology.update'), $labels)->assertSessionHasNoErrors();
        expect(app(AcademicTerminology::class)->institutionLevel())->toBe($level);
    }
    $this->putJson(route('academic-terminology.update'), $labels + ['level' => 'other'])->assertUnprocessable();
});

it('preserves custom academic labels when changing the institution level', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $service = app(AcademicTerminology::class);
    $service->save(['singular' => 'Learning Area', 'plural' => 'Learning Areas', 'level' => 'secondary']);

    $this->put(route('academic-terminology.update'), [
        'singular' => 'Learning Area',
        'plural' => 'Learning Areas',
        'level' => 'primary',
    ])->assertSessionHasNoErrors();

    expect($service->labels())->toBe(['singular' => 'Learning Area', 'plural' => 'Learning Areas'])
        ->and($service->institutionLevel())->toBe('primary');
});

it('keeps a university vocabulary separate from the original school', function () {
    $school = Institution::firstOrFail();
    $university = Institution::factory()->create(['academic_level' => 'tertiary']);
    $service = app(AcademicTerminology::class);
    $service->forInstitution($school)->save(['singular' => 'Subject', 'plural' => 'Subjects']);
    expect($service->forInstitution($university)->label(true))->toBe('Courses');
    $service->save(['singular' => 'Course Unit', 'plural' => 'Course Units']);
    expect($service->forInstitution($school)->label(true))->toBe('Subjects')
        ->and($service->forInstitution($university)->label(true))->toBe('Course Units');
});

it('shares saved course labels while keeping the catalog filter values', function () {
    Setting::create(['type' => 'system', 'title' => 'School', 'fields' => ['name' => 'St. Gideon Junior School']]);
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $labels = ['beginner' => 'Nursery', 'intermediate' => 'Lower Primary', 'advanced' => 'Upper Primary'];

    $this->put(route('academic-terminology.update'), [
        'singular' => 'Subject', 'plural' => 'Subjects', 'course_levels' => $labels,
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->get('/courses/all?level=intermediate', ['X-Inertia' => 'true'])
        ->assertOk()
        ->assertJsonPath('props.courseLevelLabels', $labels)
        ->assertJsonPath('props.levels', array_keys($labels));

    $this->putJson(route('academic-terminology.update'), [
        'singular' => 'Subject', 'plural' => 'Subjects',
        'course_levels' => array_fill_keys(array_keys($labels), 'Primary'),
    ])->assertUnprocessable()->assertJsonValidationErrors('course_levels.beginner');
});

it('stores separate course level labels for each institution', function () {
    $school = Institution::firstOrFail();
    $secondary = Institution::factory()->create(['academic_level' => 'secondary']);
    $service = app(AcademicTerminology::class);
    $labels = ['beginner' => 'Lower Secondary', 'intermediate' => 'Upper Secondary', 'advanced' => 'Advanced Level'];

    $service->forInstitution($secondary)->courseLevelLabels();
    $service->save(['singular' => 'Subject', 'plural' => 'Subjects', 'course_levels' => $labels]);

    expect($service->forInstitution($school)->courseLevelLabels()['beginner'])->toBe('Beginner')
        ->and($service->forInstitution($secondary)->courseLevelLabels())->toBe($labels);
});
