<?php

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRole;
use App\Models\InstitutionRoleAssignment;
use App\Models\InstitutionTeachingAssignment;
use App\Models\Instructor;
use App\Models\StudentFeeCharge;
use App\Models\User;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Exam\Models\Exam;
use Modules\Exam\Models\ExamAttempt;
use Modules\Exam\Models\ExamCategory;
use Tests\TestCase;

uses(RefreshDatabase::class);

function createMarkWorkflowMember(Institution $institution, string $platformRole, bool $isDefault = false): User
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

function assignMarkWorkflowRole(User $user, Institution $institution, User $assignedBy, string $roleKey): void
{
    app(InstitutionRoleCatalog::class)->provision($institution);
    $role = InstitutionRole::query()
        ->where('institution_id', $institution->id)
        ->where('key', $roleKey)
        ->firstOrFail();

    InstitutionRoleAssignment::query()->create([
        'institution_id' => $institution->id,
        'user_id' => $user->id,
        'role_id' => $role->id,
        'assigned_by' => $assignedBy->id,
        'is_active' => true,
    ]);
}

function createMarkWorkflowGroup(Institution $institution): InstitutionAcademicGroup
{
    $form = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'S.5',
        'group_type' => 'form',
        'level_snapshot' => 'secondary',
    ]);

    return InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id,
        'parent_id' => $form->id,
        'name' => 'East',
        'group_type' => 'stream',
        'level_snapshot' => 'secondary',
    ]);
}

function createMarkWorkflowAssignment(
    Institution $institution,
    AcademicPeriod $period,
    InstitutionAcademicGroup $group,
    User $teacher,
    User $admin,
    string $learningArea,
): InstitutionTeachingAssignment {
    return InstitutionTeachingAssignment::query()->create([
        'institution_id' => $institution->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'teacher_user_id' => $teacher->id,
        'assigned_by' => $admin->id,
        'learning_area' => $learningArea,
        'active_area_key' => mb_strtolower($learningArea),
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
        'group_name_snapshot' => $group->name,
        'is_active' => true,
    ]);
}

function createMarkWorkflowEnrollment(
    Institution $institution,
    AcademicPeriod $period,
    InstitutionAcademicGroup $group,
    User $student,
): InstitutionAcademicEnrollment {
    return InstitutionAcademicEnrollment::query()->create([
        'institution_id' => $institution->id,
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'student_id' => $student->id,
        'status' => 'active',
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
        'group_name_snapshot' => $group->name,
        'group_type_snapshot' => $group->group_type,
    ]);
}

it('limits mark entry to assigned learners and requires independent moderation before report compilation', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $teacher = createMarkWorkflowMember($institution, 'instructor');
    $reviewer = createMarkWorkflowMember($institution, 'instructor');
    $student = createMarkWorkflowMember($institution, 'student');
    $unassignedStudent = createMarkWorkflowMember($institution, 'student');
    assignMarkWorkflowRole($teacher, $institution, $admin, 'subject_teacher');
    assignMarkWorkflowRole($teacher, $institution, $admin, 'exams_officer');
    assignMarkWorkflowRole($reviewer, $institution, $admin, 'exams_officer');

    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'Term Two',
        'level' => 'secondary',
        'grading_rules' => ['maximum_score' => 100, 'scale' => ['A' => 80]],
    ]);
    $group = createMarkWorkflowGroup($institution);
    createMarkWorkflowEnrollment($institution, $period, $group, $student);
    $mathematics = createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'Mathematics');
    $english = createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'English');

    $this->actingAs($teacher)
        ->get(route('school-academics.reports.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard/school-reports/index')
            ->has('assignments', 2)
            ->where('assignments.0.learners.0.id', $student->id));

    $this->post(route('school-academics.mark-submissions.store'), [
        'teaching_assignment_id' => $mathematics->id,
        'student_id' => $unassignedStudent->id,
        'score' => 82,
        'grade' => 'A',
    ])->assertNotFound();

    $this->post(route('school-academics.mark-submissions.store'), [
        'teaching_assignment_id' => $mathematics->id,
        'student_id' => $student->id,
        'score' => 101,
        'grade' => 'A',
    ])->assertSessionHasErrors('score');

    $this->post(route('school-academics.mark-submissions.store'), [
        'teaching_assignment_id' => $mathematics->id,
        'student_id' => $student->id,
        'score' => 82,
        'grade' => 'A',
        'comment' => 'Strong progress.',
    ])->assertSessionHasNoErrors();

    $mathematicsSubmission = \App\Models\InstitutionAcademicMarkSubmission::query()
        ->where('teaching_assignment_id', $mathematics->id)
        ->firstOrFail();
    expect($mathematicsSubmission->status)->toBe('draft')
        ->and($mathematicsSubmission->learning_area_snapshot)->toBe('Mathematics')
        ->and($mathematicsSubmission->period_name_snapshot)->toBe('Term Two')
        ->and($mathematicsSubmission->grading_rules_snapshot)->toBe(['maximum_score' => 100, 'scale' => ['A' => 80]]);

    $this->post(route('school-academics.mark-submissions.submit', $mathematicsSubmission))
        ->assertSessionHasNoErrors();
    expect($mathematicsSubmission->fresh()->status)->toBe('submitted');

    $this->actingAs($teacher)
        ->post(route('school-academics.mark-submissions.review', $mathematicsSubmission), [
            'decision' => 'approve',
        ])
        ->assertSessionHasErrors('submission');

    $this->actingAs($reviewer)
        ->post(route('school-academics.mark-submissions.review', $mathematicsSubmission), [
            'decision' => 'approve',
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($admin)
        ->post(route('school-academics.reports.compile'), [
            'student_id' => $student->id,
            'academic_period_id' => $period->id,
        ])
        ->assertSessionHasErrors('student_id');

    $this->actingAs($teacher)
        ->post(route('school-academics.mark-submissions.store'), [
            'teaching_assignment_id' => $english->id,
            'student_id' => $student->id,
            'score' => 76,
            'grade' => 'B',
        ])
        ->assertSessionHasNoErrors();

    $englishSubmission = \App\Models\InstitutionAcademicMarkSubmission::query()
        ->where('teaching_assignment_id', $english->id)
        ->firstOrFail();
    $this->post(route('school-academics.mark-submissions.submit', $englishSubmission))
        ->assertSessionHasNoErrors();

    $this->actingAs($reviewer)
        ->post(route('school-academics.mark-submissions.review', $englishSubmission), [
            'decision' => 'approve',
        ])
        ->assertSessionHasNoErrors();

    $english->update([
        'is_active' => false,
        'active_area_key' => null,
    ]);
    createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'English');

    $this->actingAs($admin)
        ->get(route('school-academics.reports.index'))
        ->assertInertia(fn ($page) => $page
            ->where('compileTargets.0.required_marks', 2)
            ->where('compileTargets.0.approved_marks', 2));

    $this->actingAs($admin)
        ->post(route('school-academics.reports.compile'), [
            'student_id' => $student->id,
            'academic_period_id' => $period->id,
        ])
        ->assertSessionHasNoErrors();

    $report = AcademicReport::query()->firstOrFail();
    expect($report->status)->toBe('draft')
        ->and($report->results)->toHaveCount(2)
        ->and($report->results[0]['assessment_type'])->toBe('physical')
        ->and($report->results[0]['item'])->toBe('English')
        ->and($report->results[1]['item'])->toBe('Mathematics')
        ->and($report->markSubmissions)->toHaveCount(2);

    StudentFeeCharge::factory()->create([
        'institution_id' => $institution->id,
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'amount_ugx' => 300000,
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
    ]);

    $this->post(route('school-academics.reports.submit', $report))->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.approve', $report))->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.publish', $report))->assertSessionHasNoErrors();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('access.balance_ugx', 300000)
            ->where('report.results', null));
});

it('does not let a teacher use an assignment from another institution', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $otherInstitution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $teacher = createMarkWorkflowMember($institution, 'instructor');
    $otherTeacher = createMarkWorkflowMember($otherInstitution, 'instructor');
    $student = createMarkWorkflowMember($institution, 'student');
    assignMarkWorkflowRole($teacher, $institution, $admin, 'subject_teacher');
    $otherPeriod = AcademicPeriod::factory()->create([
        'institution_id' => $otherInstitution->id,
        'level' => 'secondary',
    ]);
    $otherGroup = createMarkWorkflowGroup($otherInstitution);
    createMarkWorkflowEnrollment(
        $otherInstitution,
        $otherPeriod,
        $otherGroup,
        createMarkWorkflowMember($otherInstitution, 'student'),
    );
    $otherAssignment = createMarkWorkflowAssignment($otherInstitution, $otherPeriod, $otherGroup, $otherTeacher, $admin, 'Biology');

    $this->actingAs($teacher)
        ->post(route('school-academics.mark-submissions.store'), [
            'teaching_assignment_id' => $otherAssignment->id,
            'student_id' => $student->id,
            'score' => 64,
        ])
        ->assertNotFound();

    expect(\App\Models\InstitutionAcademicMarkSubmission::query()->count())->toBe(0);
});

it('maps online exams explicitly and snapshots only finalized attempts into the learner report', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $otherInstitution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $student = createMarkWorkflowMember($institution, 'student');
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'Term Three',
        'level' => 'secondary',
        'starts_on' => '2026-01-01',
        'ends_on' => '2026-12-31',
    ]);
    $group = createMarkWorkflowGroup($institution);
    createMarkWorkflowEnrollment($institution, $period, $group, $student);
    $instructorUser = User::factory()->create(['role' => 'instructor', 'status' => 1]);
    $instructor = Instructor::query()->create([
        'user_id' => $instructorUser->id,
        'skills' => [],
        'biography' => 'Academic assessment instructor.',
        'resume' => 'resume.pdf',
        'designation' => 'Lecturer',
        'status' => 'approved',
        'payout_methods' => [],
    ]);
    $category = ExamCategory::query()->create([
        'title' => 'Academic assessments',
        'slug' => 'academic-assessments',
        'icon' => 'book',
        'status' => true,
    ]);
    $exam = Exam::query()->create([
        'title' => 'Algebra assessment',
        'slug' => 'algebra-assessment',
        'instructor_id' => $instructor->id,
        'exam_category_id' => $category->id,
        'status' => 'published',
        'total_marks' => 20,
    ]);

    $this->actingAs($admin)
        ->post(route('school-academics.online-exam-mappings.store'), [
            'academic_period_id' => $period->id,
            'academic_group_id' => $group->id,
            'exam_id' => $exam->id,
            'learning_area' => 'Mathematics',
        ])
        ->assertSessionHasNoErrors();

    $this->post(route('school-academics.online-exam-mappings.store'), [
        'academic_period_id' => $period->id,
        'academic_group_id' => $group->id,
        'exam_id' => $exam->id,
        'learning_area' => 'Mathematics',
    ])->assertSessionHasErrors('exam_id');

    $wrongLevelGroup = \App\Models\InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id,
        'name' => 'Primary class',
        'group_type' => 'class',
        'level_snapshot' => 'primary',
    ]);
    $this->post(route('school-academics.online-exam-mappings.store'), [
        'academic_period_id' => $period->id,
        'academic_group_id' => $wrongLevelGroup->id,
        'exam_id' => $exam->id,
        'learning_area' => 'Mathematics',
    ])->assertSessionHasErrors('academic_group_id');

    $this->post(route('school-academics.online-exam-mappings.store'), [
        'academic_period_id' => $period->id,
        'academic_group_id' => createMarkWorkflowGroup($otherInstitution)->id,
        'exam_id' => $exam->id,
        'learning_area' => 'Mathematics',
    ])->assertNotFound();

    $mapping = \App\Models\InstitutionOnlineExamMapping::query()->firstOrFail();
    $exam->update(['title' => 'Renamed Algebra assessment']);
    ExamAttempt::query()->create([
        'user_id' => $student->id,
        'exam_id' => $exam->id,
        'attempt_number' => 1,
        'start_time' => '2026-05-01 09:00:00',
        'end_time' => '2026-05-01 09:30:00',
        'total_marks' => 20,
        'obtained_marks' => 15,
        'status' => 'completed',
    ]);
    ExamAttempt::query()->create([
        'user_id' => User::factory()->create(['role' => 'student', 'status' => 1])->id,
        'exam_id' => $exam->id,
        'attempt_number' => 1,
        'start_time' => '2026-05-01 09:00:00',
        'end_time' => '2026-05-01 09:30:00',
        'total_marks' => 20,
        'obtained_marks' => 20,
        'status' => 'completed',
    ]);
    ExamAttempt::query()->create([
        'user_id' => $student->id,
        'exam_id' => $exam->id,
        'attempt_number' => 3,
        'start_time' => '2025-12-30 09:00:00',
        'end_time' => '2025-12-30 09:30:00',
        'total_marks' => 20,
        'obtained_marks' => 19,
        'status' => 'completed',
    ]);
    $pendingAttempt = ExamAttempt::query()->create([
        'user_id' => $student->id,
        'exam_id' => $exam->id,
        'attempt_number' => 2,
        'start_time' => '2026-05-02 09:00:00',
        'end_time' => '2026-05-02 09:30:00',
        'total_marks' => 20,
        'obtained_marks' => 17,
        'status' => 'submitted',
    ]);

    $this->post(route('school-academics.reports.compile'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
    ])->assertSessionHasErrors('student_id');
    expect(AcademicReport::query()->count())->toBe(0);

    $pendingAttempt->update(['status' => 'completed']);
    $this->post(route('school-academics.reports.compile'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
    ])->assertSessionHasNoErrors();

    $report = AcademicReport::query()->firstOrFail();
    expect($report->results)->toHaveCount(2)
        ->and($report->results[0])->toMatchArray([
            'assessment_type' => 'online_exam',
            'item' => 'Mathematics',
            'assessment_name' => 'Algebra assessment',
            'attempt_number' => 1,
            'score' => 15.0,
            'total_marks' => 20.0,
        ])
        ->and($report->results[1]['attempt_number'])->toBe(2);

    $this->patch(route('school-academics.online-exam-mappings.deactivate', $mapping->id))
        ->assertSessionHasNoErrors();
    expect($report->fresh()->results)->toBe($report->results);

    $this->post(route('school-academics.reports.submit', $report))->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.approve', $report))->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.publish', $report))->assertSessionHasNoErrors();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('report.results.0.assessment_type', 'online_exam')
            ->where('report.results.0.assessment_name', 'Algebra assessment'));

    $download = $this->get(route('student.reports.download', $report))->assertDownload("academic-report-{$report->id}.csv");
    expect($download->streamedContent())
        ->toContain('Physical examination marks (teacher assessed)')
        ->toContain('Online examination results')
        ->toContain('Algebra assessment');
});
