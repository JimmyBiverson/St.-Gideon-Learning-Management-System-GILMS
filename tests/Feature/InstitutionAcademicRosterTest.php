<?php

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRole;
use App\Models\InstitutionRoleAssignment;
use App\Models\InstitutionTeachingAssignment;
use App\Models\User;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

uses(RefreshDatabase::class);

function createRosterMember(Institution $institution, string $platformRole, bool $isDefault = false): User
{
    $user = User::factory()->create([
        'role' => $platformRole,
        'status' => 1,
        'email_verified_at' => now(),
    ]);

    InstitutionMembership::query()->create([
        'institution_id' => $institution->id,
        'user_id' => $user->id,
        'status' => 'active',
        'is_default' => $isDefault,
    ]);

    return $user;
}

function assignRosterTeacher(User $teacher, Institution $institution, User $assignedBy): void
{
    app(InstitutionRoleCatalog::class)->provision($institution);
    $role = InstitutionRole::query()
        ->where('institution_id', $institution->id)
        ->where('key', 'subject_teacher')
        ->firstOrFail();

    InstitutionRoleAssignment::query()->create([
        'institution_id' => $institution->id,
        'user_id' => $teacher->id,
        'role_id' => $role->id,
        'assigned_by' => $assignedBy->id,
        'is_active' => true,
    ]);
}

function createSecondaryLeafGroup(Institution $institution): InstitutionAcademicGroup
{
    $form = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'S.4',
        'group_type' => 'form',
        'level_snapshot' => 'secondary',
    ]);

    return InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id,
        'parent_id' => $form->id,
        'name' => 'West',
        'group_type' => 'stream',
        'level_snapshot' => 'secondary',
    ]);
}

it('creates level-aware groups, period enrollments, and authorized teaching assignments', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createRosterMember($institution, 'admin', true);
    $student = createRosterMember($institution, 'student');
    $teacher = createRosterMember($institution, 'instructor');
    assignRosterTeacher($teacher, $institution, $admin);
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'Term Two',
        'level' => 'secondary',
    ]);

    $this->actingAs($admin)
        ->get(route('school-academics.rosters.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/school-rosters/index')
            ->where('institution.academic_level', 'secondary')
            ->where('counts.groups', 0)
            ->has('staff', 2));

    $this->post(route('school-academics.rosters.groups.store'), [
        'name' => 'S.4',
        'group_type' => 'form',
    ])->assertSessionHasNoErrors();

    $form = InstitutionAcademicGroup::query()
        ->where('institution_id', $institution->id)
        ->where('group_type', 'form')
        ->firstOrFail();

    $this->post(route('school-academics.rosters.groups.store'), [
        'name' => 'West',
        'group_type' => 'stream',
        'parent_id' => $form->id,
    ])->assertSessionHasNoErrors();

    $stream = InstitutionAcademicGroup::query()
        ->where('institution_id', $institution->id)
        ->where('group_type', 'stream')
        ->firstOrFail();

    $this->post(route('school-academics.rosters.enrollments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $stream->id,
    ])->assertSessionHasNoErrors();

    $enrollment = InstitutionAcademicEnrollment::query()->firstOrFail();
    expect($enrollment->period_name_snapshot)->toBe('Term Two')
        ->and($enrollment->level_snapshot)->toBe('secondary')
        ->and($enrollment->group_name_snapshot)->toBe('West')
        ->and($enrollment->group_type_snapshot)->toBe('stream');

    $this->post(route('school-academics.rosters.enrollments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $stream->id,
    ])->assertSessionHasErrors('student_id');

    $this->post(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $teacher->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $stream->id,
        'learning_area' => 'Mathematics',
    ])->assertSessionHasNoErrors();

    $assignment = InstitutionTeachingAssignment::query()->firstOrFail();
    expect($assignment->period_name_snapshot)->toBe('Term Two')
        ->and($assignment->level_snapshot)->toBe('secondary')
        ->and($assignment->group_name_snapshot)->toBe('West')
        ->and($assignment->active_area_key)->toBe('mathematics')
        ->and(InstitutionAuditLog::query()->where('institution_id', $institution->id)->count())->toBe(4);
});

it('rejects cross-institution enrollments and mismatched period levels', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $otherInstitution = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = createRosterMember($institution, 'admin', true);
    $student = createRosterMember($institution, 'student');
    $otherStudent = createRosterMember($otherInstitution, 'student');
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'level' => 'secondary',
    ]);
    $foreignPeriod = AcademicPeriod::factory()->create([
        'institution_id' => $otherInstitution->id,
        'level' => 'primary',
    ]);
    $group = createSecondaryLeafGroup($institution);
    $foreignGroup = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $otherInstitution->id,
        'group_type' => 'class',
        'level_snapshot' => 'primary',
    ]);

    $this->actingAs($admin)
        ->post(route('school-academics.rosters.enrollments.store'), [
            'student_id' => $otherStudent->id,
            'academic_period_id' => $period->id,
            'academic_group_id' => $group->id,
        ])
        ->assertNotFound();

    $this->post(route('school-academics.rosters.enrollments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $foreignPeriod->id,
        'academic_group_id' => $group->id,
    ])->assertNotFound();

    $this->post(route('school-academics.rosters.enrollments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $foreignGroup->id,
    ])->assertNotFound();

    $primaryPeriod = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'level' => 'primary',
    ]);

    $this->post(route('school-academics.rosters.enrollments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $primaryPeriod->id,
        'academic_group_id' => $group->id,
    ])->assertSessionHasErrors('academic_group_id');

    expect(InstitutionAcademicEnrollment::query()->count())->toBe(0);
});

it('gives existing instructors marking access through a teaching assignment and revokes it on reassignment', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createRosterMember($institution, 'admin', true);
    $teacher = createRosterMember($institution, 'instructor');
    $replacementTeacher = createRosterMember($institution, 'instructor');
    $unauthorizedTeacher = createRosterMember($institution, 'student');
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'level' => 'secondary',
    ]);
    $group = createSecondaryLeafGroup($institution);

    $this->actingAs($admin)
        ->post(route('school-academics.rosters.teaching-assignments.store'), [
            'teacher_user_id' => $unauthorizedTeacher->id,
            'academic_period_id' => $period->id,
            'academic_group_id' => $group->id,
            'learning_area' => 'Mathematics',
        ])
        ->assertSessionHasErrors('teacher_user_id');

    $this->post(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $teacher->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'learning_area' => 'Mathematics',
    ])->assertSessionHasNoErrors();

    $assignment = InstitutionTeachingAssignment::query()->firstOrFail();

    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertOk();
    $this->actingAs($admin)->post(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $replacementTeacher->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'learning_area' => 'mathematics',
    ])->assertSessionHasErrors('learning_area');

    $unassign = route('school-academics.rosters.teaching-assignments.deactivate', $assignment);
    $this->actingAs($teacher)->patch($unassign)->assertForbidden();
    $this->actingAs($admin)->get(route('school-academics.rosters.index'))
        ->assertInertia(fn (Assert $page) => $page->has('assignments', 1)
            ->where('assignments.0.teacher.id', $teacher->id)
            ->where('assignments.0.learning_area', 'Mathematics'));
    $this->patch($unassign)->assertSessionHasNoErrors();
    $this->get(route('school-academics.rosters.index'))
        ->assertInertia(fn (Assert $page) => $page->has('assignments', 0));

    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertForbidden();
    $this->actingAs($admin)->post(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $replacementTeacher->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'learning_area' => 'Mathematics',
    ])->assertSessionHasNoErrors();

    expect(InstitutionTeachingAssignment::query()->where('is_active', true)->count())->toBe(1)
        ->and(InstitutionTeachingAssignment::query()->where('is_active', false)->count())->toBe(1);
});
