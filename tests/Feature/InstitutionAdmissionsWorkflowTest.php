<?php

use App\Models\Institution;
use App\Models\InstitutionAdmissionApplication;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRoleAssignment;
use App\Models\User;
use App\Notifications\CourseActivityNotification;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

function primaryAdmissionsProfile(bool $isOpen = true): array
{
    return [
        'is_open' => $isOpen,
        'address' => 'School location',
        'telephone' => '0700000000',
        'opening_days' => 'Monday to Saturday',
        'opening_hours' => '8:00 AM to 1:00 PM',
        'interview_fee_ugx' => 10000,
        'classes' => [['name' => 'Primary 1', 'fee_ugx' => 155000, 'uniform' => 'School uniform']],
        'required_documents' => ['Birth certificate copy', 'Immunisation card'],
        'fee_installment_note' => 'Fees may be paid in three instalments.',
        'general_information' => 'Contact the school for more information.',
        'general_requirements' => ['Exercise books'],
        'sponsor_name' => '',
        'sponsored_information' => '',
        'sponsored_requirements' => [],
    ];
}

function admissionsOfficer(Institution $institution): User
{
    $user = User::factory()->create(['role' => 'student', 'status' => 1]);
    $user->institutionMemberships()->firstOrCreate(
        ['institution_id' => $institution->id],
        ['status' => 'active', 'is_default' => false],
    );
    $role = app(InstitutionRoleCatalog::class)->provision($institution)->firstWhere('key', 'admissions_officer');
    InstitutionRoleAssignment::create([
        'institution_id' => $institution->id,
        'user_id' => $user->id,
        'role_id' => $role->id,
        'is_active' => true,
    ]);

    return $user;
}

it('keeps admissions closed until authorized staff publish a primary school profile', function () {
    $institution = Institution::factory()->create([
        'academic_level' => 'primary',
        'admissions_profile' => primaryAdmissionsProfile(false),
    ]);

    $this->get(route('admissions.show', $institution))->assertNotFound();

    $officer = admissionsOfficer($institution);
    $this->actingAs($officer)
        ->get(route('school-admissions.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/school-admissions/index')
            ->where('profile.is_open', false));

    $profileWithoutClasses = primaryAdmissionsProfile(true);
    $profileWithoutClasses['classes'] = [];
    $this->put(route('school-admissions.profile.update'), $profileWithoutClasses)
        ->assertSessionHasErrors('classes');

    $this->put(route('school-admissions.profile.update'), primaryAdmissionsProfile(true))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('institution_audit_logs', [
        'institution_id' => $institution->id,
        'action' => 'admissions.profile_updated',
    ]);
    $this->get(route('admissions.show', $institution))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admissions/show')
            ->where('institution.name', $institution->name)
            ->where('profile.classes.0.name', 'Primary 1'));
});

it('records applications against the school profile and requires admission checks before acceptance', function () {
    $institution = Institution::factory()->create([
        'academic_level' => 'primary',
        'admissions_profile' => primaryAdmissionsProfile(),
    ]);
    $payload = [
        'applicant_name' => 'Test Applicant',
        'guardian_name' => 'Parent Name',
        'guardian_phone' => '0700000001',
        'guardian_email' => 'parent@example.test',
        'guardian_consent' => true,
        'requested_class' => 'Primary 1',
        'previous_school' => 'Previous Primary School',
    ];
    $officer = admissionsOfficer($institution);
    Notification::fake();

    $this->post(route('admissions.submit', $institution), [
        ...$payload,
        'guardian_consent' => false,
    ])->assertSessionHasErrors('guardian_consent');

    $this->post(route('admissions.submit', $institution), $payload)
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $application = InstitutionAdmissionApplication::query()->sole();
    expect($application->status)->toBe('submitted')
        ->and($application->consented_at)->not->toBeNull()
        ->and($application->interview_fee_ugx)->toBe(10000)
        ->and($application->required_documents_snapshot)->toBe(['Birth certificate copy', 'Immunisation card'])
        ->and($application->document_statuses)->toBe([
            'Birth certificate copy' => 'pending',
            'Immunisation card' => 'pending',
        ]);
    Notification::assertSentTo($officer, CourseActivityNotification::class, fn ($notification, $channels): bool =>
        $channels === ['database', 'mail']
        && $notification->toArray($officer)['title'] === 'New admission application'
        && $notification->toArray($officer)['url'] === route('school-admissions.index', [], false));
    $this->assertDatabaseHas('institution_audit_logs', [
        'institution_id' => $institution->id,
        'action' => 'admissions.application_submitted',
    ]);

    $officer = admissionsOfficer($institution);
    $this->actingAs($officer);
    $update = [
        'status' => 'accepted',
        'interview_fee_paid' => false,
        'guardian_present' => false,
        'document_statuses' => $application->document_statuses,
        'decision_note' => '',
        'linked_student_id' => '',
    ];
    $this->put(route('school-admissions.applications.update', $application), $update)
        ->assertSessionHasErrors('document_statuses');

    $verifiedDocuments = [
        'Birth certificate copy' => 'verified',
        'Immunisation card' => 'verified',
    ];
    $this->put(route('school-admissions.applications.update', $application), [
        ...$update,
        'document_statuses' => $verifiedDocuments,
        'guardian_present' => true,
    ])->assertSessionHasErrors('interview_fee_paid');
    $this->put(route('school-admissions.applications.update', $application), [
        ...$update,
        'document_statuses' => $verifiedDocuments,
        'interview_fee_paid' => true,
    ])->assertSessionHasErrors('guardian_present');

    $student = User::factory()->create(['role' => 'student', 'status' => 1]);
    $student->institutionMemberships()->firstOrCreate(
        ['institution_id' => $institution->id],
        ['status' => 'active', 'is_default' => false],
    );
    $usersBeforeAcceptance = User::count();
    $update = [
        ...$update,
        'interview_fee_paid' => true,
        'guardian_present' => true,
        'document_statuses' => $verifiedDocuments,
        'linked_student_id' => (string) $student->id,
    ];
    $this->put(route('school-admissions.applications.update', $application), $update)
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($application->fresh()->status)->toBe('accepted')
        ->and($application->fresh()->linked_student_id)->toBe($student->id)
        ->and(User::count())->toBe($usersBeforeAcceptance);
    $this->get(route('school-academics.rosters.index', [
        'task' => 'learners',
        'student_search' => $student->name,
        'enrollment_student_id' => $student->id,
    ]))->assertOk()->assertInertia(fn ($page) => $page
        ->where('enrollmentStudentId', (string) $student->id)
        ->where('students.0.id', $student->id));
    $this->assertDatabaseHas('institution_audit_logs', [
        'institution_id' => $institution->id,
        'action' => 'admissions.application_updated',
        'subject_user_id' => $student->id,
    ]);
});

it('does not expose applicant management or link a learner from another institution', function () {
    $institution = Institution::factory()->create([
        'academic_level' => 'primary',
        'admissions_profile' => primaryAdmissionsProfile(),
    ]);
    $otherInstitution = Institution::factory()->create(['academic_level' => 'primary']);
    $officer = admissionsOfficer($institution);
    $outsideStudent = User::factory()->create(['role' => 'student', 'status' => 1]);
    $outsideStudent->institutionMemberships()->firstOrCreate(
        ['institution_id' => $otherInstitution->id],
        ['status' => 'active', 'is_default' => false],
    );
    $application = InstitutionAdmissionApplication::query()->create([
        'institution_id' => $institution->id,
        'applicant_name' => 'Applicant',
        'guardian_name' => 'Guardian',
        'guardian_phone' => '0700000000',
        'requested_class' => 'Primary 1',
        'required_documents_snapshot' => [],
        'document_statuses' => [],
    ]);
    $this->actingAs($officer);

    $this->get(route('school-admissions.index'))->assertOk();
    $this->put(route('school-admissions.applications.update', $application), [
        'status' => 'interview',
        'interview_fee_paid' => false,
        'guardian_present' => false,
        'document_statuses' => [],
        'decision_note' => '',
        'linked_student_id' => (string) $outsideStudent->id,
    ])->assertNotFound();

    $unauthorized = User::factory()->create(['role' => 'student', 'status' => 1]);
    $unauthorized->institutionMemberships()->firstOrCreate(
        ['institution_id' => $institution->id],
        ['status' => 'active', 'is_default' => false],
    );
    $this->actingAs($unauthorized)->get(route('school-admissions.index'))->assertForbidden();
});
