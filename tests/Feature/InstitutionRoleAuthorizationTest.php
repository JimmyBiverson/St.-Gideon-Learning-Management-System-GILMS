<?php

use App\Http\Middleware\EnsureInstitutionPermission;
use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRole;
use App\Models\InstitutionRoleAssignment;
use App\Models\PlatformRoleAssignment;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\InstitutionRoleAccess;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $this->roles = app(InstitutionRoleCatalog::class)->provision($this->institution)->keyBy('key');
    $this->access = app(InstitutionRoleAccess::class);
});

it('keeps individual fee policies and leadership comments separate at every institution level', function (string $level, string $leaderKey) {
    $this->institution->update(['academic_level' => $level]);
    foreach (['bursar', $leaderKey] as $key) {
        $user = User::factory()->create();
        InstitutionMembership::factory()->create(['user_id' => $user->id, 'institution_id' => $this->institution->id]);
        InstitutionRoleAssignment::create([
            'institution_id' => $this->institution->id, 'user_id' => $user->id,
            'role_id' => $this->roles[$key]->id, 'is_active' => true,
        ]);
        $permissions = $this->access->permissionsFor($user, $this->institution);
        if ($key === 'bursar') {
            expect($permissions)->toContain('finance.access-policy.manage')
                ->not->toContain('reports.comments.leadership', 'reports.publish');
        } else {
            expect($permissions)->toContain('reports.comments.leadership')
                ->not->toContain('finance.access-policy.manage');
        }
    }
})->with([
    ['primary', 'headteacher'],
    ['secondary', 'principal'],
    ['tertiary', 'vice_chancellor'],
]);

it('gives the bursar finance authority without report publication or role administration', function () {
    $user = User::factory()->create();
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
        'role_id' => $this->roles['bursar']->id,
        'is_active' => true,
    ]);

    expect($this->access->hasPermission($user, 'finance.payments.verify', $this->institution))->toBeTrue()
        ->and($this->access->hasPermission($user, 'finance.payments.reverse', $this->institution))->toBeTrue()
        ->and($this->access->hasPermission($user, 'reports.publish', $this->institution))->toBeFalse()
        ->and($this->access->hasPermission($user, 'institution.roles.manage', $this->institution))->toBeFalse();
});

it('lands a librarian in the institution workspace without exposing finance or report operations', function () {
    $user = User::factory()->create(['role' => 'student']);
    InstitutionMembership::factory()->create(['user_id' => $user->id, 'institution_id' => $this->institution->id]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id, 'user_id' => $user->id,
        'role_id' => $this->roles['librarian']->id, 'is_active' => true,
    ]);
    $this->actingAs($user);
    expect(roleLandingUrl($user))->toBe(route('school-academics.workspace'));
    $this->get(route('school-academics.workspace'))
        ->assertOk()->assertInertia(fn ($page) => $page
            ->component('dashboard/institution-workspace')
            ->where('institutionContext.roles.0', 'Librarian')
            ->has('shortcuts', 0));
    $this->get(route('school-academics.index'))->assertForbidden();
});

it('denies a cashier payment verification and reversals', function () {
    $user = User::factory()->create();
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
        'role_id' => $this->roles['cashier']->id,
        'is_active' => true,
    ]);

    expect($this->access->hasPermission($user, 'finance.payments.record', $this->institution))->toBeTrue()
        ->and($this->access->hasPermission($user, 'finance.payments.verify', $this->institution))->toBeFalse()
        ->and($this->access->hasPermission($user, 'finance.payments.reverse', $this->institution))->toBeFalse();
});

it('gives the bursar a scoped workspace and keeps cashier payments pending until verification', function () {
    $bursar = User::factory()->create(['role' => 'instructor']);
    $cashier = User::factory()->create(['role' => 'instructor']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1]);

    foreach ([$bursar, $cashier, $student] as $user) {
        InstitutionMembership::factory()->create([
            'institution_id' => $this->institution->id,
            'user_id' => $user->id,
        ]);
    }

    foreach ([[$bursar, 'bursar'], [$cashier, 'cashier']] as [$user, $roleKey]) {
        InstitutionRoleAssignment::create([
            'institution_id' => $this->institution->id,
            'user_id' => $user->id,
            'role_id' => $this->roles[$roleKey]->id,
            'is_active' => true,
        ]);
    }

    $period = AcademicPeriod::factory()->create([
        'institution_id' => $this->institution->id,
    ]);
    $individualPolicy = route('school-academics.periods.individual-policy.update', $period);
    $policyData = ['student_id' => $student->id, 'target' => 50, 'held' => true, 'reset' => false, 'reason' => 'Agreed payment arrangement'];
    $this->actingAs($cashier)->put($individualPolicy, $policyData)->assertForbidden();
    $this->actingAs($bursar)->put($individualPolicy, $policyData)->assertSessionHasNoErrors();
    $this->assertDatabaseHas('individual_result_policies', ['student_id' => $student->id, 'target' => 50, 'held' => true]);
    $decision = app(\App\Services\AcademicReportAccessService::class)->accessDecision($student, $period->id);
    expect($decision['individual_hold'])->toBeTrue()->and($decision['accessible'])->toBeFalse();
    $this->put($individualPolicy, [...$policyData, 'reset' => true, 'target' => null])->assertSessionHasNoErrors();
    $this->assertDatabaseMissing('individual_result_policies', ['student_id' => $student->id]);
    StudentFeeCharge::factory()->create([
        'institution_id' => $this->institution->id,
        'academic_period_id' => $period->id,
        'student_id' => $student->id,
        'amount_ugx' => 120000,
    ]);

    $this->actingAs($bursar)
        ->get(route('school-academics.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/school/index')
            ->where('permissions', fn ($permissions) => collect($permissions)->contains('finance.payments.verify'))
            ->where('institutionContext.id', $this->institution->id)
            ->where('institutionContext.activePeriod.name', $period->name)
            ->has('students', 1));

    $this->actingAs($cashier)
        ->post(route('school-academics.payments.store'), [
            'student_id' => $student->id,
            'academic_period_id' => $period->id,
            'amount_ugx' => 120000,
            'method' => 'cash',
            'reference' => 'CASHIER-POST-001',
        ])
        ->assertSessionHasNoErrors();

    $payment = StudentFeePayment::query()->where('reference', 'CASHIER-POST-001')->firstOrFail();
    expect($payment->status)->toBe('pending');

    $this->post(route('school-academics.payments.confirm', $payment))->assertForbidden();
    $this->post(route('school-academics.payments.reverse', $payment), [
        'reason' => 'Cashier cannot reverse payments.',
    ])->assertForbidden();

    $this->actingAs($bursar)
        ->post(route('school-academics.payments.confirm', $payment))
        ->assertSessionHasNoErrors();

    expect($payment->fresh()->status)->toBe('confirmed');
});

it('keeps role grants limited to the institution and its configured academic level', function () {
    $user = User::factory()->create();
    $otherInstitution = Institution::factory()->create(['academic_level' => 'primary']);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $otherInstitution->id,
        'user_id' => $user->id,
        'is_default' => false,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $user->id,
        'role_id' => $this->roles['bursar']->id,
        'is_active' => true,
    ]);
    $primaryRoles = app(InstitutionRoleCatalog::class)->provision($otherInstitution)->keyBy('key');
    InstitutionRoleAssignment::create([
        'institution_id' => $otherInstitution->id,
        'user_id' => $user->id,
        'role_id' => $primaryRoles['headteacher']->id,
        'is_active' => true,
    ]);

    expect($this->access->hasPermission($user, 'finance.payments.verify', $this->institution))->toBeTrue()
        ->and($this->access->hasPermission($user, 'finance.payments.verify', $otherInstitution))->toBeFalse()
        ->and($this->access->hasPermission($user, 'institution.roles.manage', $otherInstitution))->toBeFalse();
});

it('limits legacy administrators to their default institution membership', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $otherInstitution = Institution::factory()->create();
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $admin->id,
        'is_default' => true,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $otherInstitution->id,
        'user_id' => $admin->id,
        'is_default' => false,
    ]);

    expect($this->access->hasPermission($admin, 'institution.roles.manage', $this->institution))->toBeTrue()
        ->and($this->access->hasPermission($admin, 'institution.roles.manage', $otherInstitution))->toBeFalse();
});

it('grants platform-wide authority only through an explicit platform role assignment', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    expect($this->access->hasPermission($admin, 'institution.roles.manage', $this->institution))->toBeFalse();

    PlatformRoleAssignment::create([
        'user_id' => $admin->id,
        'role_key' => 'super_administrator',
        'is_active' => true,
    ]);

    expect($this->access->hasPermission($admin, 'institution.roles.manage', $this->institution))->toBeTrue();
});

it('enforces institution permissions in middleware', function () {
    $cashier = User::factory()->create();
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $cashier->id,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $cashier->id,
        'role_id' => $this->roles['cashier']->id,
        'is_active' => true,
    ]);

    Route::middleware(['web', 'auth', EnsureInstitutionPermission::class.':finance.payments.verify'])
        ->get('/__test/institution-finance-verification', fn () => response()->noContent());

    $this->actingAs($cashier)->get('/__test/institution-finance-verification')->assertForbidden();
});

it('recovers a stale institution selection only to the users own unambiguous membership', function () {
    $staff = User::factory()->create(['role' => 'student']);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $staff->id,
        'is_default' => false,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $staff->id,
        'role_id' => $this->roles['class_teacher']->id,
        'is_active' => true,
    ]);
    $outside = Institution::factory()->create(['academic_level' => 'secondary']);

    $this->actingAs($staff)
        ->withSession(['active_institution_id' => $outside->id])
        ->get(route('school-academics.reports.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('institutionContext.id', $this->institution->id)
            ->where('institutionPermissions', fn ($permissions) => $permissions->contains('reports.submit')
                && ! $permissions->contains('finance.payments.verify')));

    expect(session()->has('active_institution_id'))->toBeFalse();
    $this->get(route('school-academics.index'))->assertForbidden();
});

it('lists members and role templates only within the current institution', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $otherMember = User::factory()->create();
    $otherInstitution = Institution::factory()->create();

    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $admin->id,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $otherInstitution->id,
        'user_id' => $otherMember->id,
    ]);

    $this->actingAs($admin)
        ->get(route('institution-access.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/institution-access/index')
            ->where('institution.id', $this->institution->id)
            ->where('institutionPermissions', fn ($permissions) => $permissions->contains('institution.roles.manage'))
            ->where('membersCount', 1)
            ->has('users.data', 1)
            ->where('users.data.0.id', $admin->id));

    expect($this->institution->roles()->where('key', 'bursar')->exists())->toBeTrue();
});

it('creates custom roles only from permissions held by the actor and audits the change', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $admin->id,
    ]);

    $this->actingAs($admin)
        ->post(route('institution-access.roles.store'), [
            'name' => 'Attendance Coordinator',
            'category' => 'Academics',
            'description' => 'Coordinates attendance records.',
            'permissions' => ['institution.dashboard.view'],
            'available_levels' => ['secondary'],
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $role = $this->institution->roles()->where('key', 'custom_attendance_coordinator')->firstOrFail();
    expect($role->is_system)->toBeFalse()
        ->and($role->permissions)->toBe(['institution.dashboard.view'])
        ->and($this->institution->auditLogs()->where('action', 'institution_role.created')->exists())->toBeTrue();
});

it('assigns institution roles without changing the legacy account role', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $bursar = User::factory()->create(['role' => 'student']);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $admin->id,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $bursar->id,
    ]);

    $response = $this->actingAs($admin)
        ->put(route('institution-access.users.roles.update', $bursar), [
            'role_ids' => [$this->roles['bursar']->id],
        ]);

    $response->assertRedirect()->assertSessionHasNoErrors();
    expect($bursar->fresh()->role)->toBe('student')
        ->and($this->access->hasPermission($bursar, 'finance.payments.verify', $this->institution))->toBeTrue()
        ->and($this->institution->auditLogs()->where('action', 'institution_user.roles_updated')->exists())->toBeTrue();
});

it('reflects a role replacement across the menu permissions and record actions', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $staff = User::factory()->create(['role' => 'student']);
    $student = User::factory()->create(['role' => 'student']);
    foreach ([$admin, $staff, $student] as $user) {
        InstitutionMembership::factory()->create([
            'institution_id' => $this->institution->id, 'user_id' => $user->id, 'is_default' => true,
        ]);
    }

    $this->actingAs($admin)->put(route('institution-access.users.roles.update', $staff), [
        'role_ids' => [$this->roles['bursar']->id],
    ])->assertSessionHasNoErrors();
    $this->actingAs($staff)->get(route('school-academics.index'))->assertOk();
    $this->get(route('school-academics.reports.index'))->assertForbidden();

    $this->actingAs($admin)->put(route('institution-access.users.roles.update', $staff), [
        'role_ids' => [$this->roles['academic_registrar']->id],
    ])->assertSessionHasNoErrors();

    $period = AcademicPeriod::factory()->create(['institution_id' => $this->institution->id]);
    $report = AcademicReport::factory()->create([
        'institution_id' => $this->institution->id, 'academic_period_id' => $period->id,
        'student_id' => $student->id, 'status' => 'draft', 'submitted_by' => $admin->id,
    ]);
    StudentFeeCharge::factory()->create([
        'institution_id' => $this->institution->id, 'academic_period_id' => $period->id,
        'student_id' => $student->id,
    ]);

    $this->actingAs($staff)->get(route('school-academics.index'))->assertInertia(fn ($page) => $page
        ->where('institutionContext.roles.0', 'Academic Registrar')
        ->has('charges', 0)->has('payments', 0)->has('accessRequests', 0));
    $this->get(route('school-academics.rosters.index'))->assertInertia(fn ($page) => $page
        ->component('dashboard/school-rosters/index')->has('students', 0)->has('enrollments', 0));
    $this->get(route('school-academics.reports.index'))->assertOk();
    $this->post(route('school-academics.reports.submit', $report))->assertSessionHasNoErrors();
    expect($report->fresh()->status)->toBe('submitted');
    $this->post(route('school-academics.payments.store'))->assertForbidden();
    $this->get(route('institution-access.index'))->assertForbidden();
});

it('posts fees and creates a draft report for a learner whose default school is different', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1]);
    $other = Institution::factory()->create(['academic_level' => 'primary']);

    foreach ([[$admin, $this->institution, true], [$student, $this->institution, false], [$student, $other, true]] as [$user, $institution, $default]) {
        InstitutionMembership::factory()->create([
            'institution_id' => $institution->id, 'user_id' => $user->id, 'is_default' => $default,
        ]);
    }

    $period = AcademicPeriod::factory()->create(['institution_id' => $this->institution->id]);
    $this->actingAs($admin)->post(route('school-academics.charges.store'), [
        'student_id' => $student->id, 'academic_period_id' => $period->id,
        'description' => 'Tuition', 'amount_ugx' => 100000,
    ])->assertRedirect()->assertSessionHasNoErrors();
    $this->post(route('school-academics.payments.store'), [
        'student_id' => $student->id, 'academic_period_id' => $period->id,
        'amount_ugx' => 100000, 'method' => 'cash', 'reference' => 'SECOND-SCHOOL-TEST',
    ])->assertRedirect()->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.store'), [
        'student_id' => $student->id, 'academic_period_id' => $period->id,
        'results' => [['item' => 'Mathematics', 'score' => 80]],
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->assertDatabaseHas('student_fee_payments', [
        'institution_id' => $this->institution->id, 'reference' => 'SECOND-SCHOOL-TEST', 'status' => 'confirmed',
    ]);
    $this->assertDatabaseHas('academic_reports', [
        'institution_id' => $this->institution->id, 'student_id' => $student->id, 'status' => 'draft',
    ]);
});

it('rejects role grants that would exceed the assigning users permissions', function () {
    $roleManager = User::factory()->create();
    $target = User::factory()->create();
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $roleManager->id,
    ]);
    InstitutionMembership::factory()->create([
        'institution_id' => $this->institution->id,
        'user_id' => $target->id,
    ]);

    $limitedRole = InstitutionRole::create([
        'institution_id' => $this->institution->id,
        'key' => 'custom_role_manager',
        'name' => 'Role Manager',
        'category' => 'Administration',
        'permissions' => ['institution.roles.manage'],
        'available_levels' => null,
        'is_system' => false,
    ]);
    InstitutionRoleAssignment::create([
        'institution_id' => $this->institution->id,
        'user_id' => $roleManager->id,
        'role_id' => $limitedRole->id,
        'is_active' => true,
    ]);

    $this->actingAs($roleManager)
        ->put(route('institution-access.users.roles.update', $target), [
            'role_ids' => [$this->roles['bursar']->id],
        ])
        ->assertForbidden();

    expect($target->institutionRoleAssignments()->exists())->toBeFalse();
});

it('resumes a staff report link only for a signed-in member with report permissions', function () {
    $target = route('school-academics.reports.index', ['task' => 'review']);
    foreach (['student', 'admin'] as $role) {
        $user = User::factory()->create(['role' => $role, 'status' => 1]);
        $user->institutionMemberships()->updateOrCreate(['institution_id' => $this->institution->id], [
            'status' => 'active', 'is_default' => true,
        ]);
        $this->actingAs($user)->withSession(['url.intended' => $target]);
        expect(redirectIntended(roleLandingUrl($user))->getTargetUrl())
            ->toBe($role === 'admin' ? $target : route('student.index', ['tab' => 'courses']));
        expect(session()->has('url.intended'))->toBeFalse();
    }
});
