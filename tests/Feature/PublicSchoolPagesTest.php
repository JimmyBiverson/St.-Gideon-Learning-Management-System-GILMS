<?php

use App\Models\Page;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Frontend\Models\Project;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
    Setting::create([
        'type' => 'system',
        'title' => 'System',
        'fields' => ['name' => 'St. Gideon Junior School', 'frontend' => true],
    ]);
    $this->project = Project::create([
        'name' => 'School website', 'type' => 'real', 'theme_color' => 'Zinc', 'theme_config' => '{}',
    ]);
});

it('publishes the saved welcome and background without changing the active homepage', function () {
    Storage::fake('public');
    $admin = User::factory()->create(['role' => 'admin']);
    $home = $this->project->pages()->create([
        'title' => 'St. Gideon Junior School', 'slug' => 'school', 'url' => '/school',
        'type' => 'home', 'status' => true, 'metadata' => ['existing' => 'keep'],
    ]);
    $draft = $this->project->pages()->create([
        'title' => 'Draft Homepage', 'slug' => 'draft', 'url' => '/draft',
        'type' => 'home', 'status' => false,
    ]);

    $this->actingAs($admin)->post(route('frontend-pages.update', $draft), [
        'title' => $draft->title, 'type' => 'home', 'welcome_title' => 'Draft welcome',
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->post(route('frontend-pages.update', $home), [
        'title' => $home->title, 'type' => 'home', 'welcome_title' => 'Welcome to our school',
        'banner' => UploadedFile::fake()->image('campus.jpg'),
    ])->assertRedirect()->assertSessionHasNoErrors();

    $home->refresh();
    expect($home->metadata)->toBe(['existing' => 'keep', 'welcome_title' => 'Welcome to our school']);
    Storage::disk('public')->assertExists($home->getFirstMedia()->getPathRelativeToRoot());
    $this->get('/', ['X-Inertia' => 'true'])->assertOk()
        ->assertJsonPath('component', 'Frontend/index')
        ->assertJsonPath('props.page.id', $home->id)
        ->assertJsonPath('props.page.metadata.welcome_title', 'Welcome to our school')
        ->assertJsonPath('props.page.banner', $home->banner);
});

it('keeps an existing public menu link working after a page title changes', function () {
    $team = $this->project->pages()->create([
        'title' => 'St. Gideon Team', 'slug' => 'st-gideon-team', 'url' => '/our-team',
        'type' => 'inner', 'status' => true,
    ]);
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->post(route('frontend-pages.update', $team), [
        'title' => 'Meet the St. Gideon Team', 'type' => 'inner',
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->get('/our-team', ['X-Inertia' => 'true'])->assertOk()
        ->assertJsonPath('component', 'Frontend/index')
        ->assertJsonPath('props.page.id', $team->id)
        ->assertJsonPath('props.page.title', 'Meet the St. Gideon Team');
});

it('serves the edited careers heading and banner on the public careers page', function () {
    Storage::fake('public');
    $careers = Page::create([
        'name' => 'Careers', 'title' => 'Careers', 'slug' => 'careers',
        'type' => 'inner_page', 'active' => true,
    ]);
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->post(route('custom-page.update', $careers), [
        '_method' => 'PUT', 'title' => 'Join St. Gideon', 'name' => 'Join our school',
        'slug' => 'careers', 'active' => '1', 'description' => '<p>Meet the team.</p>',
        'banner' => UploadedFile::fake()->image('careers.jpg'),
    ])->assertRedirect()->assertSessionHasNoErrors();

    $careers->refresh();
    Storage::disk('public')->assertExists($careers->getFirstMedia()->getPathRelativeToRoot());
    $this->get('/careers', ['X-Inertia' => 'true'])->assertOk()
        ->assertJsonPath('component', 'inner/index')
        ->assertJsonPath('props.page.name', 'Join our school')
        ->assertJsonPath('props.page.banner', $careers->banner)
        ->assertJsonPath('props.page.description', '<p>Meet the team.</p>');
});
