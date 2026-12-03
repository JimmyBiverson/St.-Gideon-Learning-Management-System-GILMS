<?php

use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('creates an institution registry without assigning an academic level by default', function () {
    $institution = Institution::factory()->create(['academic_level' => null]);

    expect($institution->fresh()->academic_level)->toBeNull();
});

it('links newly created users to the only active institution without changing their roles', function () {
    $users = collect([
        User::factory()->create(['role' => 'admin']),
        User::factory()->create(['role' => 'instructor']),
    ]);

    $institution = Institution::query()->firstOrFail();

    expect($institution->memberships()->whereIn('user_id', $users->pluck('id'))->count())->toBe(2)
        ->and($users->every(fn (User $user): bool => $user->fresh()->institutionMemberships()->exists()))->toBeTrue()
        ->and($users->pluck('role')->all())->toBe(['admin', 'instructor']);
});

it('does not guess an institution for new users after multiple institutions exist', function () {
    Institution::factory()->create();

    $user = User::factory()->create();

    expect($user->institutionMemberships)->toBeEmpty();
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
    $user->institutionMemberships()->delete();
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

it('switches only to an active school that the signed-in administrator belongs to', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $secondary = Institution::factory()->create(['academic_level' => 'secondary']);
    $outside = Institution::factory()->create();
    InstitutionMembership::factory()->create(['institution_id' => $secondary->id, 'user_id' => $admin->id, 'status' => 'active']);
    $this->actingAs($admin)->post(route('institutions.select', $secondary))->assertRedirect(route('dashboard'))
        ->assertSessionHas('active_institution_id', $secondary->id);
    $this->post(route('institutions.select', $outside))->assertForbidden()
        ->assertSessionHas('active_institution_id', $secondary->id);
});

it('creates an independent tertiary school for an administrator and selects it', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)->post(route('institutions.store'), ['name' => 'New College', 'academic_level' => 'tertiary'])
        ->assertRedirect(route('institution-access.index'));
    $school = Institution::where('name', 'New College')->sole();
    expect($school->academic_level)->toBe('tertiary')
        ->and($admin->institutionRoleAssignments()->where('institution_id', $school->id)->exists())->toBeTrue()
        ->and(session('active_institution_id'))->toBe($school->id);
    $this->actingAs(User::factory()->create(['role' => 'student']))->post(route('institutions.store'), ['name' => 'Blocked', 'academic_level' => 'primary'])->assertForbidden();
});
