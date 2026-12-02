<?php

use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

it('creates an institution registry without assigning an academic level by default', function () {
    $institution = Institution::factory()->create(['academic_level' => null]);

    expect($institution->fresh()->academic_level)->toBeNull();
});

it('backfills existing users without changing their roles or terminology settings', function () {
    Setting::create([
        'type' => 'system',
        'title' => 'System Settings',
        'fields' => ['name' => 'Example Learning Institute'],
    ]);
    $terminology = Setting::create([
        'type' => 'academic_terminology',
        'title' => 'Academic Terminology',
        'fields' => ['singular' => 'Learning Area', 'plural' => 'Learning Areas'],
    ]);
    $users = collect([
        User::factory()->create(['role' => 'admin']),
        User::factory()->create(['role' => 'instructor']),
    ]);

    Schema::dropIfExists('institution_memberships');
    Schema::dropIfExists('institutions');
    $migration = require database_path('migrations/2026_12_01_202232_create_institutions_and_memberships_tables.php');
    $migration->up();

    $institution = Institution::query()->firstOrFail();

    expect($institution->name)->toBe('Example Learning Institute')
        ->and($institution->academic_level)->toBeNull()
        ->and($institution->memberships)->toHaveCount(2)
        ->and($users->every(fn (User $user): bool => $user->fresh()->institutionMemberships()->exists()))->toBeTrue()
        ->and($users->pluck('role')->all())->toBe(['admin', 'instructor'])
        ->and($terminology->fresh()->fields)->toBe(['singular' => 'Learning Area', 'plural' => 'Learning Areas']);
});

it('relates members and institutions through an explicit membership', function () {
    $institution = Institution::factory()->create();
    $user = User::factory()->create();
    $membership = InstitutionMembership::factory()->create([
        'institution_id' => $institution->id,
        'user_id' => $user->id,
        'is_default' => true,
    ]);

    expect($user->institutionMemberships)->toHaveCount(1)
        ->and($user->institutions->modelKeys())->toBe([$institution->id])
        ->and($institution->memberships->modelKeys())->toBe([$membership->id])
        ->and($institution->users->modelKeys())->toBe([$user->id])
        ->and($membership->fresh()->is_default)->toBeTrue();
});

it('allows a user to hold separate memberships in multiple institutions', function () {
    $user = User::factory()->create();
    $first = Institution::factory()->create();
    $second = Institution::factory()->create();

    InstitutionMembership::factory()->create([
        'institution_id' => $first->id,
        'user_id' => $user->id,
        'is_default' => true,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $second->id,
        'user_id' => $user->id,
        'is_default' => false,
    ]);

    expect($user->institutions)->toHaveCount(2)
        ->and($user->institutionMemberships->pluck('institution_id')->all())->toContain($first->id, $second->id);
});
