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
use App\Models\StudentFeeCharge;
use App\Models\User;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(RefreshDatabase::class);

it('grades existing instructors’ marks from the period scale and preserves the saved grading snapshot', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $teacher = createMarkWorkflowMember($institution, 'instructor');
    $student = createMarkWorkflowMember($institution, 'student');
    $period = AcademicPeriod::factory()->create(['institution_id' => $institution->id, 'level' => 'secondary']);
    $group = createMarkWorkflowGroup($institution);
    createMarkWorkflowEnrollment($institution, $period, $group, $student);
    $assignment = createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'Mathematics');
    $bands = [
        ['minimum' => 0, 'maximum' => 49, 'grade' => 'F9'],
        ['minimum' => 50, 'maximum' => 60, 'grade' => 'C5'],
        ['minimum' => 61, 'maximum' => 100, 'grade' => 'C4'],
    ];

    $this->actingAs($admin)->put(route('school-academics.periods.grading-scale.update', $period), [
        'maximum' => 100, 'bands' => $bands,
    ])->assertRedirect()->assertSessionHasNoErrors();

    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('assignments.0.grading_scale.bands.1.grade', 'C5'));
    foreach ([50 => 'C5', 60 => 'C5', 61 => 'C4'] as $score => $grade) {
        $this->post(route('school-academics.mark-submissions.store'), [
            'teaching_assignment_id' => $assignment->id, 'student_id' => $student->id,
            'score' => $score, 'grade' => 'A',
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('institution_academic_mark_submissions', [
            'teaching_assignment_id' => $assignment->id, 'student_id' => $student->id,
            'score' => $score, 'grade' => $grade,
        ]);
    }
    $this->put(route('school-academics.periods.grading-scale.update', $period), [
        'maximum' => 50, 'bands' => $bands,
    ])->assertForbidden();
    $this->actingAs($admin)->put(route('school-academics.periods.grading-scale.update', $period), [
        'maximum' => 50, 'bands' => $bands,
    ])->assertSessionHasNoErrors();
    $this->actingAs($teacher)->post(route('school-academics.mark-submissions.store'), [
        'teaching_assignment_id' => $assignment->id, 'student_id' => $student->id, 'score' => 55,
    ])->assertSessionHasNoErrors();
    $this->assertDatabaseHas('institution_academic_mark_submissions', [
        'teaching_assignment_id' => $assignment->id, 'score' => 55, 'grade' => 'C5',
    ]);

    $otherStudent = createMarkWorkflowMember($institution, 'student');
    foreach ([$student, $otherStudent] as $learner) {
        AcademicReport::factory()->create([
            'institution_id' => $institution->id, 'academic_period_id' => $period->id,
            'student_id' => $learner->id,
        ]);
    }
    $this->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->has('reports', 1)
        ->where('reports.0.student_id', $student->id)
        ->missing('reports.0.results'));
});

it('lets a teacher use an admin-set physical exam and combines differently weighted papers into a graded report', function () {
    $institution = Institution::factory()->create(['academic_level' => 'secondary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $teacher = createMarkWorkflowMember($institution, 'instructor');
    $otherTeacher = createMarkWorkflowMember($institution, 'instructor');
    $student = createMarkWorkflowMember($institution, 'student');
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id, 'level' => 'secondary',
        'grading_rules' => ['maximum_score' => 100, 'scale' => [
            ['minimum' => 0, 'maximum' => 49, 'grade' => 'F9'],
            ['minimum' => 50, 'maximum' => 60, 'grade' => 'C5'],
            ['minimum' => 61, 'maximum' => 100, 'grade' => 'C4'],
        ]],
    ]);
    $group = createMarkWorkflowGroup($institution);
    createMarkWorkflowEnrollment($institution, $period, $group, $student);
    $assignment = createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'Science');
    $examUrl = route('school-academics.physical-exams.store');
    $paper = ['exam_assignment_id' => $assignment->id, 'exam_title' => 'Paper 1', 'exam_maximum' => 40];
    $this->actingAs($otherTeacher)->post($examUrl, $paper)->assertForbidden();
    $this->actingAs($admin)->post($examUrl, $paper)->assertSessionHasNoErrors();
    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('assignments.0.physical_exams.0.title', 'Paper 1'));
    $this->post($examUrl, [...$paper, 'exam_title' => 'Paper 2', 'exam_maximum' => 60])->assertSessionHasNoErrors();

    foreach ([['Paper 1', 20, 'C5'], ['Paper 2', 50, 'C4']] as [$title, $score, $grade]) {
        $exam = \App\Models\InstitutionPhysicalExam::where('title', $title)->firstOrFail();
        $data = ['teaching_assignment_id' => $assignment->id, 'student_id' => $student->id, 'physical_exam_id' => $exam->id];
        $markUrl = route('school-academics.mark-submissions.store');
        $this->actingAs($teacher)->post($markUrl, [...$data, 'score' => 100])->assertSessionHasErrors('score');
        $this->post($markUrl, [...$data, 'score' => $score, 'grade' => 'Ignored'])->assertSessionHasNoErrors();
        $mark = \App\Models\InstitutionAcademicMarkSubmission::where('physical_exam_id', $exam->id)->sole();
        expect($mark->grade)->toBe($grade);
        $this->post(route('school-academics.mark-submissions.submit', $mark))->assertSessionHasNoErrors();
        $this->actingAs($admin)->post(route('school-academics.mark-submissions.review', $mark), ['decision' => 'approve'])->assertSessionHasNoErrors();
        if ($title === 'Paper 1') {
            $this->post(route('school-academics.reports.compile'), ['student_id' => $student->id, 'academic_period_id' => $period->id])
                ->assertSessionHasErrors('student_id');
        }
    }

    $this->post(route('school-academics.reports.compile'), ['student_id' => $student->id, 'academic_period_id' => $period->id])
        ->assertSessionHasNoErrors();
    $report = AcademicReport::where('student_id', $student->id)->sole();
    expect((float) $report->results[0]['score'])->toBe(70.0)
        ->and($report->results[0]['grade'])->toBe('C4')
        ->and($report->results[0]['assessments'])->toHaveCount(2)
        ->and($report->summary)->toContain('C4 (70.00%');
});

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

    $this->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->has('reviewQueue', 0));
    $this->actingAs($reviewer)->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->has('reviewQueue', 1)
        ->where('reviewQueue.0.id', $mathematicsSubmission->id));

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
        ->and($report->results[0]['item'])->toBe('English')
        ->and($report->results[1]['item'])->toBe('Mathematics')
        ->and($report->markSubmissions)->toHaveCount(2);

    $this->get(route('school-academics.reports.index', [
        'report_status' => 'draft',
        'report_search' => $student->email,
    ]))->assertInertia(fn ($page) => $page
        ->has('reports', 1)
        ->where('reports.0.results.0.item', 'English'));
    $this->get(route('school-academics.reports.index', ['report_status' => 'published']))
        ->assertInertia(fn ($page) => $page->has('reports', 0));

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
