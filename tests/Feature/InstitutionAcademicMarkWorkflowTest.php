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
    $this->actingAs($admin)->post($examUrl, $paper)->assertForbidden();
    $this->actingAs($teacher)->post($examUrl, $paper)->assertSessionHasNoErrors();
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

it('authorizes and versions weighted reports and serves PDF and QR verification without exposing learner information', function () {
    \Illuminate\Support\Facades\Storage::fake('local');
    \Illuminate\Support\Facades\Storage::fake('public');
    $school = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = createMarkWorkflowMember($school, 'admin', true);
    $teacher = createMarkWorkflowMember($school, 'instructor');
    $learner = createMarkWorkflowMember($school, 'student');
    $learner->addMedia(\Illuminate\Http\UploadedFile::fake()->image('portrait.png', 120, 160))
        ->withCustomProperties(['name' => 'profile'])->toMediaCollection('default', 'public');
    $guardian = createMarkWorkflowMember($school, 'student');
    $other = createMarkWorkflowMember($school, 'student');
    $period = AcademicPeriod::factory()->create(['institution_id' => $school->id, 'level' => 'primary']);
    $group = InstitutionAcademicGroup::factory()->create(['institution_id' => $school->id, 'name' => 'Primary 6', 'group_type' => 'class', 'level_snapshot' => 'primary']);
    createMarkWorkflowEnrollment($school, $period, $group, $learner);
    $assignment = createMarkWorkflowAssignment($school, $period, $group, $teacher, $admin, 'English');
    $policy = \App\Services\WeightedAcademicResults::primaryDefaults();
    $policyUrl = route('school-academics.periods.weighted-policy', $period);
    $this->actingAs($teacher)->put($policyUrl, $policy)->assertForbidden();
    $this->actingAs($admin)->put($policyUrl, $policy)->assertSessionHasNoErrors();
    $payload = ['submit_sheet' => true, 'rows' => [
        ['student_id' => $learner->id, 'code' => 'MOT', 'score' => 88, 'state' => 'completed'],
        ['student_id' => $learner->id, 'code' => 'EOT', 'score' => 92, 'state' => 'completed'],
    ]];
    $submitUrl = route('school-academics.weighted-marks.save', $assignment);
    $this->actingAs($admin)->post($submitUrl, $payload)->assertNotFound();
    $this->actingAs($teacher)->post($submitUrl, $payload)->assertSessionHasNoErrors();
    $this->actingAs($admin)->put($policyUrl, [...$policy, 'precision' => 1])->assertSessionHasErrors('assessments');
    $this->post(route('school-academics.marksheets.review'), ['marks' => \App\Models\InstitutionAcademicMarkSubmission::pluck('id')->all()])->assertSessionHasNoErrors();
    $compile = ['student_id' => $learner->id, 'academic_period_id' => $period->id];
    $this->post(route('school-academics.reports.compile'), $compile)->assertSessionHasNoErrors();
    $report = AcademicReport::where('student_id', $learner->id)->sole();
    expect((float) $report->academic_summary['total'])->toBe(90.0)->and($report->results[0]['grade'])->toBe('D1');
    $design = ['name' => 'Primary report', 'school_name' => 'St Gideon Junior School', 'title' => 'Primary assessment report', 'accent' => '#1245BD',
        'show_grade_key' => true, 'show_teacher_comment' => true, 'show_head_comment' => true, 'show_online' => true];
    $this->post(route('school-academics.reports.template.save'), [
        ...$design, 'logo' => \Illuminate\Http\UploadedFile::fake()->image('badge.png'),
    ])->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.submit', $report))->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.approve', $report))->assertSessionHasErrors('report');
    foreach (['review', 'approve', 'publish'] as $step) {
        $this->post(route('school-academics.reports.'.$step, $report))->assertSessionHasNoErrors();
    }
    $first = $report->versions()->sole();
    $verify = route('academic-report.verify', $first->verification_token);
    $this->get($verify)->assertOk()->assertSee('Authentic and published')->assertDontSee($learner->name);
    $this->post(route('school-academics.rosters.guardians.link'), ['student_id' => $learner->id, 'guardian_email' => $guardian->email])->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.template.save'), [
        ...$design, 'title' => 'Revised term report', 'accent' => '#176042', 'remove_logo' => true,
    ])->assertSessionHasNoErrors();
    $this->get(route('school-academics.reports.template.preview'))->assertOk()->assertSee('Revised term report')->assertDontSee('class="watermark"', false);
    $this->actingAs($learner)->get(route('student.reports.document', $report))->assertOk()
        ->assertSee('class="watermark"', false)->assertSee('Grade key')->assertSee('MOT')->assertSee('EOT')
        ->assertSee('alt="Learner photo"', false)
        ->assertSee('Primary assessment report')->assertDontSee('Revised term report');
    $document = route('student.reports.document', [$report, 'pdf' => 1]);
    $this->actingAs($other)->get($document)->assertNotFound();
    $pdf = $this->actingAs($learner)->get($document)->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect(substr($pdf->getContent(), 0, 5))->toBe('%PDF-');
    $this->actingAs($guardian)->get(route('student.guardian-reports'))->assertOk()->assertSee($learner->name);
    $this->get($document)->assertOk();
    $this->actingAs($admin)->post(route('school-academics.reports.revise', $report), ['action' => 'reopen', 'reason' => 'Correct scoring transcription.'])->assertSessionHasNoErrors();
    $this->get($verify)->assertOk()->assertSee('Superseded')->assertDontSee($learner->name);
    $this->actingAs($learner)->get($document)->assertNotFound();
    $this->actingAs($teacher)->post($submitUrl, $payload)->assertSessionHasNoErrors();
    $this->actingAs($admin)->post(route('school-academics.marksheets.review'), ['marks' => \App\Models\InstitutionAcademicMarkSubmission::pluck('id')->all()])->assertSessionHasNoErrors();
    $this->post(route('school-academics.reports.compile'), $compile)->assertSessionHasNoErrors();
    foreach (['submit', 'review', 'approve', 'publish'] as $step) {
        $this->post(route('school-academics.reports.'.$step, $report))->assertSessionHasNoErrors();
    }
    expect($report->versions()->count())->toBe(2)->and($first->refresh()->snapshot['results'][0]['grade'])->toBe('D1');
    $this->actingAs($learner)->get(route('student.reports.document', $report))->assertOk()
        ->assertSee('Revised term report')->assertSee('#176042')->assertDontSee('class="watermark"', false);
});

it('opens self-enrollment on term dates, creates the roster automatically and requires a new selection next term', function () {
    $this->travelTo(\Illuminate\Support\Carbon::parse('2027-01-09 12:00:00', 'Africa/Kampala'));
    $school = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = createMarkWorkflowMember($school, 'admin', true);
    $teacher = createMarkWorkflowMember($school, 'instructor');
    $learner = createMarkWorkflowMember($school, 'student');
    $learner->institutionMemberships()->where('institution_id', $school->id)->update(['primary_stage' => 'upper_primary']);
    $instructor = \App\Models\Instructor::create([
        'user_id' => $teacher->id, 'skills' => [], 'biography' => '', 'resume' => '',
        'designation' => 'Teacher', 'status' => 'approved', 'payout_methods' => [],
    ]);
    $category = \Modules\Course\Models\CourseCategory::create(['title' => 'Term Subjects', 'slug' => 'term-subjects', 'status' => true]);
    $course = \Modules\Course\Models\Course::create([
        'title' => 'Science', 'slug' => 'term-science', 'course_type' => 'general', 'status' => 'approved',
        'level' => 'beginner', 'short_description' => 'Science for the term', 'pricing_type' => 'free',
        'instructor_id' => $instructor->id, 'course_category_id' => $category->id,
    ]);
    $first = AcademicPeriod::factory()->create(['institution_id' => $school->id, 'level' => 'primary',
        'name' => 'Term I', 'starts_on' => '2027-01-10', 'ends_on' => '2027-01-20']);
    $group = InstitutionAcademicGroup::factory()->create(['institution_id' => $school->id, 'name' => 'Primary 6', 'group_type' => 'class', 'level_snapshot' => 'primary']);
    $group->forceFill(['primary_stage' => 'upper_primary'])->save();
    $firstAssignment = createMarkWorkflowAssignment($school, $first, $group, $teacher, $admin, 'Science');
    $firstAssignment->update(['lms_course_id' => $course->id]);
    $this->actingAs($admin)->post(route('school-academics.periods.store'), [
        'name' => 'Term II', 'starts_on' => '2027-02-01', 'ends_on' => '2027-03-20', 'copy_subjects' => true,
    ])->assertSessionHasNoErrors();
    $second = AcademicPeriod::where('institution_id', $school->id)->where('name', 'Term II')->sole();
    $secondAssignment = $second->teachingAssignments()->sole();
    expect($secondAssignment->lms_course_id)->toBe($course->id);
    $this->actingAs($learner);
    $url = route('course-enrollments.store');
    $payload = ['user_id' => $learner->id, 'course_id' => $course->id, 'enrollment_type' => 'free'];
    $this->postJson($url, $payload)->assertUnprocessable()->assertJsonValidationErrors('course_id');
    $this->get(route('student.index', 'courses'))->assertInertia(fn ($page) => $page
        ->where('primaryCatalog.period', null)->where('primaryCatalog.next_period.name', 'Term I'));
    $this->travelTo(\Illuminate\Support\Carbon::parse('2027-01-10 00:15:00', 'Africa/Kampala'));
    $this->post($url, $payload + ['academic_period_id' => $first->id])->assertSessionHasNoErrors();
    $this->post($url, $payload + ['academic_period_id' => $first->id])->assertSessionHasNoErrors();
    $firstPlacement = $first->enrollments()->sole();
    expect($firstPlacement->academic_group_id)->toBe($group->id)->and($firstPlacement->subjects()->count())->toBe(1);
    $marks = app(\App\Services\AcademicMarkSubmissionService::class);
    expect($marks->eligibleLearners($firstAssignment)->whereKey($learner)->exists())->toBeTrue();
    $this->travelTo(\Illuminate\Support\Carbon::parse('2027-01-21 12:00:00', 'Africa/Kampala'));
    $this->postJson($url, $payload)->assertUnprocessable();
    $this->get(route('student.index', 'courses'))->assertInertia(fn ($page) => $page
        ->where('primaryCatalog.period', null)->where('primaryCatalog.next_period.name', 'Term II'));
    $this->travelTo(\Illuminate\Support\Carbon::parse('2027-02-01 12:00:00', 'Africa/Kampala'));
    expect($marks->eligibleLearners($secondAssignment)->whereKey($learner)->exists())->toBeFalse();
    $this->postJson($url, $payload + ['academic_period_id' => $first->id])->assertUnprocessable();
    $this->post($url, $payload + ['academic_period_id' => $second->id])->assertSessionHasNoErrors();
    expect($second->enrollments()->sole()->subjects()->count())->toBe(1)
        ->and($marks->eligibleLearners($secondAssignment)->whereKey($learner)->exists())->toBeTrue()
        ->and($learner->enrollments()->count())->toBe(1);
});

it('opens past subject work by class and term during holidays and keeps it separate from current registration', function (string $level, string $pastClass, string $nextClass) {
    \Illuminate\Support\Facades\Storage::fake('public');
    $school = Institution::factory()->create(['academic_level' => $level]);
    $admin = createMarkWorkflowMember($school, 'admin', true);
    $teacher = createMarkWorkflowMember($school, 'instructor');
    $learner = createMarkWorkflowMember($school, 'student');
    $other = createMarkWorkflowMember($school, 'student');
    $instructor = \App\Models\Instructor::create([
        'user_id' => $teacher->id, 'skills' => [], 'biography' => '', 'resume' => '',
        'designation' => 'Teacher', 'status' => 'approved', 'payout_methods' => [],
    ]);
    $category = \Modules\Course\Models\CourseCategory::create(['title' => 'School subjects', 'slug' => 'school-subjects', 'status' => true]);
    $old = \Modules\Course\Models\Course::create([
        'title' => 'Previous science', 'slug' => 'previous-science', 'course_type' => 'general',
        'status' => 'approved', 'level' => 'beginner', 'short_description' => 'Previous term science',
        'instructor_id' => $instructor->id, 'course_category_id' => $category->id,
        'pricing_type' => 'free', 'expiry_type' => 'lifetime',
    ]);
    $current = $old->replicate()->fill(['title' => 'Current science', 'slug' => 'current-science']);
    $current->save();
    $past = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => $level, 'name' => 'Term III', 'academic_year' => '2026',
        'starts_on' => '2026-09-07', 'ends_on' => '2026-12-04',
    ]);
    $next = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => $level, 'name' => 'Term II', 'academic_year' => '2027',
        'starts_on' => '2027-05-24', 'ends_on' => '2027-08-20',
    ]);
    $groupType = $level === 'primary' ? 'class' : 'form';
    $previousGroup = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $school->id, 'name' => $pastClass, 'group_type' => $groupType, 'level_snapshot' => $level,
    ]);
    $nextGroup = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $school->id, 'name' => $nextClass, 'group_type' => $groupType, 'level_snapshot' => $level,
    ]);
    $pastAssignment = createMarkWorkflowAssignment($school, $past, $previousGroup, $teacher, $admin, 'Science');
    $pastAssignment->update(['lms_course_id' => $old->id, 'is_active' => false]);
    createMarkWorkflowAssignment($school, $next, $nextGroup, $teacher, $admin, 'Science')->update(['lms_course_id' => $current->id]);
    $placement = createMarkWorkflowEnrollment($school, $past, $previousGroup, $learner);
    $placement->subjects()->attach($old);
    createMarkWorkflowEnrollment($school, $next, $nextGroup, $learner);
    $learner->enrollments()->create([
        'course_id' => $old->id, 'enrollment_type' => 'free', 'entry_date' => '2026-09-08 12:00:00', 'expiry_date' => '2026-12-04 12:00:00',
    ]);
    $section = \Modules\Course\Models\CourseSection::create(['course_id' => $old->id, 'title' => 'Plants']);
    $lesson = \Modules\Course\Models\SectionLesson::create([
        'course_id' => $old->id, 'course_section_id' => $section->id, 'title' => 'Plant cells',
        'lesson_type' => 'text', 'lesson_src' => '<p>Revision notes.</p>', 'status' => true,
    ]);
    \Illuminate\Support\Facades\Storage::disk('public')->put('lessons/revision.txt', 'Revision worksheet');
    $resource = $lesson->resources()->create(['title' => 'Worksheet', 'type' => 'file', 'resource' => '/storage/lessons/revision.txt']);
    $notesUrl = route('lessons.notes.text', $lesson);
    $subjects = route('student.index', 'courses');
    $this->travelTo(\Illuminate\Support\Carbon::parse('2026-12-05 12:00', 'Africa/Kampala'));
    $this->actingAs($learner)->get($subjects)->assertInertia(fn ($page) => $page
        ->where('primaryCatalog.period', null)->has('primaryCatalog.revision_terms', 1)
        ->where('primaryCatalog.revision_terms.0.group', $pastClass)
        ->where('primaryCatalog.revision_terms.0.year', '2026')
        ->where('primaryCatalog.revision_terms.0.subjects.0.id', $old->id));
    $this->get(route('student.course.show', [$old->id, 'modules']))->assertInertia(fn ($page) => $page
        ->where('modules.0.section_lessons.0.title', 'Plant cells')->where('watchHistory.current_watching_id', (string) $lesson->id));
    $watch = \Modules\Course\Models\WatchHistory::ofCourse($old->id)->ofUser($learner->id)->sole();
    $this->get(route('course.play.start', ['lesson', $watch, $lesson->id]))->assertInertia(fn ($page) => $page
        ->where('watching.lesson_src', '<p>Revision notes.</p>'));
    $this->get(route('student.course.show', [$old->id, 'resources']))->assertOk();
    $this->get($notesUrl)->assertDownload('topic-'.$lesson->id.'-notes.txt');
    $this->get(route('lessons.notes.resource', $resource))->assertDownload('revision.txt');
    $this->actingAs($other)->get($subjects)->assertInertia(fn ($page) => $page->has('primaryCatalog.revision_terms', 0));
    $this->get($notesUrl)->assertForbidden();

    // Older course sign-ups have no term subject pivot. Their dated registration still identifies the previous course.
    $placement->subjects()->detach($old);
    $this->travelTo(\Illuminate\Support\Carbon::parse('2027-05-24 12:00', 'Africa/Kampala'));
    $this->actingAs($learner)->get($subjects)->assertInertia(fn ($page) => $page
        ->where('primaryCatalog.period.id', $next->id)->where('primaryCatalog.class_name', $nextClass)
        ->where('primaryCatalog.subjects.0.id', $current->id)->where('primaryCatalog.subjects.0.registered', false)
        ->where('primaryCatalog.revision_terms.0.subjects.0.id', $old->id));
})->with([
    'Primary 5 to Primary 7' => ['primary', 'Primary 5', 'Primary 7'],
    'O Level to A Level' => ['secondary', 'S.2 O Level', 'S.5 A Level'],
]);

it('marks LMS enrollees in one sheet, publishes their report cards, and gates each learner’s signed report', function () {
    \Illuminate\Support\Facades\Storage::fake('local');
    $institution = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = createMarkWorkflowMember($institution, 'admin', true);
    $teacher = createMarkWorkflowMember($institution, 'instructor');
    $students = collect(range(1, 2))->map(fn () => createMarkWorkflowMember($institution, 'student'));
    $outsider = createMarkWorkflowMember($institution, 'student');
    $instructor = \App\Models\Instructor::create([
        'user_id' => $teacher->id, 'skills' => [], 'biography' => '', 'resume' => '',
        'designation' => 'Teacher', 'status' => 'approved', 'payout_methods' => [],
    ]);
    $category = \Modules\Course\Models\CourseCategory::create(['title' => 'Science', 'slug' => 'science', 'status' => true]);
    $course = \Modules\Course\Models\Course::create([
        'title' => 'Primary Science', 'slug' => 'primary-science', 'course_type' => 'general', 'status' => 'approved',
        'level' => 'beginner', 'short_description' => 'Primary science lessons',
        'instructor_id' => $instructor->id, 'course_category_id' => $category->id,
    ]);
    foreach ($students as $student) {
        $student->enrollments()->create(['course_id' => $course->id, 'enrollment_type' => 'lifetime', 'entry_date' => now()]);
    }
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $institution->id, 'level' => 'primary', 'fee_clearance_percentage' => 100,
        'starts_on' => now()->subDay(), 'ends_on' => now()->addMonth(),
        'grading_rules' => ['maximum_score' => 100, 'scale' => [
            ['minimum' => 0, 'maximum' => 49, 'grade' => 'F9'], ['minimum' => 50, 'maximum' => 69, 'grade' => 'C5'],
            ['minimum' => 70, 'maximum' => 100, 'grade' => 'C4'],
        ]],
    ]);
    $group = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $institution->id, 'name' => 'Primary 5', 'group_type' => 'class', 'level_snapshot' => 'primary',
    ]);
    $assignment = createMarkWorkflowAssignment($institution, $period, $group, $teacher, $admin, 'Science');
    $this->actingAs($admin)->patch(route('school-academics.rosters.groups.primary-stage', $group), ['stage' => 'upper_primary'])->assertSessionHasNoErrors();
    $this->actingAs($admin)->patch(route('school-academics.rosters.teaching-assignments.subject', $assignment), ['lms_course_id' => $course->id])
        ->assertSessionHasNoErrors();
    foreach (['lower_primary' => 0, 'upper_primary' => 1] as $stage => $count) {
        $this->actingAs($students[0])->patch(route('student.primary-stage.update'), ['stage' => $stage])->assertSessionHasNoErrors();
        $this->get(route('student.index', 'courses'))->assertInertia(fn ($page) => $page->has('primaryCatalog.subjects', $count));
    }
    $this->actingAs($admin);
    $this->post(route('school-academics.reports.template.save'), [
        'name' => 'Primary Report', 'school_name' => 'St. Gideon Junior School', 'title' => 'Academic Report Card',
        'accent' => '#17663b', 'signer_name' => 'Sample Headteacher',
        'show_grade_key' => true, 'show_teacher_comment' => true, 'show_head_comment' => true, 'show_online' => true,
        'logo' => \Illuminate\Http\UploadedFile::fake()->image('badge.png'),
        'signature' => \Illuminate\Http\UploadedFile::fake()->image('signature.png'),
    ])->assertSessionHasNoErrors();
    $this->put(route('school-academics.periods.comment-rules.update', [$period, 'leadership']), [
        'rules' => [['minimum' => 0, 'comment' => 'Keep practising.'], ['minimum' => 70, 'comment' => 'Strong progress.']],
    ])->assertSessionHasNoErrors();
    $examUrl = route('school-academics.physical-exams.store');
    $paper = ['exam_assignment_id' => $assignment->id, 'exam_title' => 'Class paper', 'exam_maximum' => 40];
    $this->actingAs($admin)->post($examUrl, $paper)->assertForbidden();
    $this->actingAs($teacher)->post($examUrl, $paper)->assertSessionHasNoErrors();
    $this->actingAs($teacher)->post($examUrl, [
        'exam_assignment_id' => $assignment->id, 'exam_title' => 'Teacher paper', 'exam_maximum' => 60,
        'exam_date' => '2026-12-17', 'exam_instructions' => 'Bring your ruler.',
    ])->assertSessionHasNoErrors()->assertRedirectContains('sheet_exam=');
    $this->actingAs($students[0])->get(route('student.index', 'exams'))->assertInertia(fn ($page) => $page
        ->has('physicalExams', 2)->where('physicalExams.0.instructions', 'Bring your ruler.')->where('physicalExams.0.report_id', null));
    $this->actingAs($outsider)->get(route('student.index', 'exams'))->assertInertia(fn ($page) => $page->has('physicalExams', 0));
    $this->actingAs($students[0])->get(route('student.reports.sample'))->assertInertia(fn ($page) => $page->component('student/report-sample'));
    $this->actingAs($teacher);
    $this->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('assignments.0.subject_title', 'Primary Science')->has('assignments.0.learners', 2)->where('reportTemplate', null));
    $exams = \App\Models\InstitutionPhysicalExam::orderBy('id')->get();
    foreach ($exams as $exam) {
        $payload = [
            'teaching_assignment_id' => $assignment->id, 'physical_exam_id' => $exam->id, 'submit_sheet' => true,
            'rows' => $students->map(fn ($student) => ['student_id' => $student->id, 'score' => (float) $exam->maximum_score * 0.75])->all(),
        ];
        $this->actingAs($teacher)->post(route('school-academics.marksheets.save'), [
            ...$payload, 'rows' => [...$payload['rows'], ['student_id' => $outsider->id, 'score' => 30]],
        ])->assertNotFound();
        $this->assertDatabaseMissing('institution_academic_mark_submissions', ['physical_exam_id' => $exam->id]);
        $this->post(route('school-academics.marksheets.save'), $payload)->assertSessionHasNoErrors();
        $ids = \App\Models\InstitutionAcademicMarkSubmission::where('physical_exam_id', $exam->id)->pluck('id')->all();
        expect($ids)->toHaveCount(2);
        $this->actingAs($admin)->post(route('school-academics.marksheets.review'), ['marks' => $ids])->assertSessionHasNoErrors();
    }

    $this->post(route('school-academics.reports.compile'), ['student_id' => $students[0]->id, 'academic_period_id' => $period->id])->assertSessionHasNoErrors();
    $report = AcademicReport::where('student_id', $students[0]->id)->sole();
    $this->put(route('school-academics.reports.comments.update', [$report, 'leadership']), ['comment' => 'Excellent effort this term.'])->assertSessionHasNoErrors();
    foreach (['submit', 'approve', 'publish'] as $step) {
        $this->post(route('school-academics.reports.'.$step, $report))->assertSessionHasNoErrors();
    }
    $this->post(route('school-academics.reports.publish-ready'), [
        'learners' => [['student_id' => $students[1]->id, 'academic_period_id' => $period->id]],
    ])->assertSessionHasNoErrors();
    $held = AcademicReport::where('student_id', $students[1]->id)->sole();
    StudentFeeCharge::factory()->create(['institution_id' => $institution->id, 'student_id' => $students[1]->id, 'academic_period_id' => $period->id, 'amount_ugx' => 100000]);
    expect($report->refresh()->status)->toBe('published')->and($held->staff_comments['leadership'])->toBe('Strong progress.');
    $this->actingAs($students[0])->get(route('student.reports.show', $report))->assertInertia(fn ($page) => $page
        ->where('report.staff_comments.leadership', 'Excellent effort this term.')
        ->where('presentation.average', 75)
        ->where('presentation.grade', 'C4')
        ->where('presentation.template.school_name', 'St. Gideon Junior School')
        ->where('presentation.template.signature', fn ($value) => str_starts_with($value, 'data:image/png;base64,')));
    $this->actingAs($students[1])->get(route('student.reports.show', $held))->assertInertia(fn ($page) => $page
        ->where('presentation', null)->where('report.results', null));
});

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
