<?php

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\ClassTuitionPlan;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionTeachingAssignment;
use App\Models\Instructor;
use App\Models\StudentFeeCharge;
use App\Models\User;
use App\Notifications\CourseActivityNotification;
use App\Notifications\VerifyEmailNotification;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Modules\Course\Models\Course;
use Modules\Course\Models\CourseCategory;

uses(RefreshDatabase::class);

it('takes a newly registered learner from term enrollment to a bursar-cleared PDF', function () {
    $notificationChannel = Notification::getFacadeRoot();
    Notification::fake();
    $key = Str::lower(Str::random(10));
    $school = Institution::factory()->create(['name' => 'GILMS Demonstration School', 'academic_level' => 'primary']);
    $join = fn (User $user) => $user->institutionMemberships()->firstOrCreate(
        ['institution_id' => $school->id], ['status' => 'active', 'is_default' => true],
    );
    $staff = function (string $role) use ($join): User {
        $user = User::factory()->create(['role' => $role, 'status' => 1]);
        $join($user);

        return $user;
    };
    $admin = $staff('admin');
    $teacher = $staff('instructor');
    $bursar = $staff('student');
    $examsOfficer = $staff('instructor');
    $otherSchoolAdmin = User::factory()->create(['role' => 'admin', 'status' => 1]);
    $otherSchoolAdmin->institutionMemberships()->firstOrCreate(
        ['institution_id' => Institution::factory()->create(['academic_level' => 'primary'])->id],
        ['status' => 'active', 'is_default' => true],
    );
    config(['notifications.email_admins' => true]);
    app(InstitutionRoleCatalog::class)->provision($school);
    $this->actingAs($admin)->put(route('institution-access.users.roles.update', $bursar), [
        'role_ids' => [$school->roles()->where('key', 'bursar')->sole()->id],
    ])->assertSessionHasNoErrors();
    $this->put(route('institution-access.users.roles.update', $examsOfficer), [
        'role_ids' => [$school->roles()->where('key', 'exams_officer')->sole()->id],
    ])->assertSessionHasNoErrors();
    $group = InstitutionAcademicGroup::factory()->create([
        'institution_id' => $school->id, 'name' => 'Primary 6 Blue', 'group_type' => 'class',
        'level_snapshot' => 'primary', 'primary_stage' => 'upper_primary',
    ]);
    $instructor = Instructor::create([
        'user_id' => $teacher->id, 'skills' => [], 'biography' => '', 'resume' => '',
        'designation' => 'Teacher', 'status' => 'approved', 'payout_methods' => [],
    ]);
    $category = CourseCategory::create(['title' => 'Test subjects', 'slug' => 'test-subjects-'.$key, 'status' => true]);
    $course = Course::create([
        'title' => 'English', 'slug' => 'test-english-'.$key, 'course_type' => 'general', 'status' => 'approved',
        'level' => 'beginner', 'short_description' => 'Primary 6 English', 'instructor_id' => $instructor->id,
        'course_category_id' => $category->id, 'pricing_type' => 'free', 'expiry_type' => 'lifetime',
    ]);
    $periodLabel = 'Test Term I';
    $this->post(route('school-academics.periods.store'), [
        'name' => $periodLabel, 'starts_on' => '2027-01-10', 'ends_on' => '2027-03-10', 'use_primary_weights' => true,
    ])->assertSessionHasNoErrors();
    $period = AcademicPeriod::where('institution_id', $school->id)->where('name', $periodLabel)->sole();
    $tuition = ['academic_period_id' => $period->id, 'academic_group_id' => $group->id, 'amount_ugx' => 150000];
    $this->actingAs($bursar)->post(route('school-academics.class-tuition.store'), $tuition)->assertSessionHasNoErrors();
    $this->actingAs($admin);
    $draft = $course->replicate();
    $draft->fill(['slug' => 'draft-english-'.$key, 'title' => 'Draft English', 'status' => 'draft'])->save();
    $this->get(route('school-academics.rosters.index'))->assertInertia(fn ($page) => $page
        ->has('subjects', 1)->where('subjects.0.title', 'English')->where('subjects.0.teacher_id', $teacher->id));
    $this->post(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $teacher->id, 'academic_period_id' => $period->id, 'academic_group_id' => $group->id,
        'learning_area' => 'English Language', 'lms_course_id' => $course->id,
    ])->assertSessionHasNoErrors();
    Notification::assertSentTo($teacher, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($teacher)['title'] === 'New subject assignment');
    $assignment = InstitutionTeachingAssignment::where('academic_period_id', $period->id)->sole();
    $this->postJson(route('school-academics.rosters.teaching-assignments.store'), [
        'teacher_user_id' => $teacher->id, 'academic_period_id' => $period->id, 'academic_group_id' => $group->id,
        'learning_area' => 'Second English name', 'lms_course_id' => $course->id,
    ])->assertUnprocessable()->assertJsonValidationErrors('lms_course_id')
        ->assertJsonPath('errors.lms_course_id.0', "English is already assigned to {$teacher->name} for Primary 6 Blue in Test Term I. Use that assignment to create the exam in Academic reports → Exams & marks.");
    $this->post(route('logout'))->assertRedirect();

    $email = "report-journey-{$key}@example.test";
    $password = 'ExamplePassword123!';
    $this->post(route('register.store'), [
        'name' => 'Primary Six Test Learner', 'email' => $email, 'password' => $password,
        'password_confirmation' => $password, 'recaptcha_status' => false,
    ])->assertRedirect(route('verify-email.index'));
    $student = User::where('email', $email)->sole();
    $join($student);
    $subjects = route('student.index', 'courses');
    $this->get($subjects)->assertRedirect(route('verify-email.index'));
    $verificationUrl = Notification::sent($student, VerifyEmailNotification::class)->sole()->toMail($student)->viewData['url'];
    $this->get($verificationUrl)->assertRedirect();
    expect($student->refresh()->hasVerifiedEmail())->toBeTrue();
    $this->patch(route('student.primary-stage.update'), ['stage' => 'upper_primary'])->assertSessionHasNoErrors();

    $enroll = route('course-enrollments.store');
    $registration = ['course_id' => $course->id, 'user_id' => $student->id, 'academic_period_id' => $period->id, 'enrollment_type' => 'free'];
    $this->travelTo(Carbon::parse('2027-01-09 12:00', 'Africa/Kampala'));
    $this->get($subjects)->assertInertia(fn ($page) => $page
        ->where('primaryCatalog.period', null)->where('primaryCatalog.next_period.name', $periodLabel));
    $this->postJson($enroll, $registration)->assertUnprocessable()->assertJsonValidationErrors('course_id');
    $this->assertDatabaseMissing('institution_academic_enrollments', ['student_id' => $student->id]);
    $this->travelTo(Carbon::parse('2027-01-10 00:01', 'Africa/Kampala'));
    $this->from($subjects)->post($enroll, $registration)->assertSessionHas('success');
    $this->assertDatabaseHas('student_fee_charges', [
        'student_id' => $student->id, 'academic_period_id' => $period->id, 'amount_ugx' => 150000,
        'class_tuition_plan_id' => ClassTuitionPlan::sole()->id,
    ]);
    $this->post(route('school-academics.class-tuition.store'), $tuition)->assertForbidden();
    $this->get($subjects)->assertInertia(fn ($page) => $page->where('primaryCatalog.subjects.0.registered', true));
    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('assignments.0.id', $assignment->id)->where('assignments.0.learners.0.id', $student->id)
        ->where('examAssignments.0.label', 'English · Primary 6 Blue · Test Term I'));
    $this->post(route('school-academics.physical-exams.store'), [
        'exam_assignment_id' => $assignment->id, 'assessment_code' => 'MOT',
        'exam_date' => '2027-02-01', 'exam_instructions' => 'Bring a pencil.',
    ])->assertSessionHasNoErrors()->assertRedirectContains('#weighted-marks');
    $scheduledPaper = \App\Models\InstitutionPhysicalExam::where('teaching_assignment_id', $assignment->id)->sole();
    $this->get(route('exams.index', ['exam_type' => 'physical']))->assertInertia(fn ($page) => $page
        ->where('examType', 'physical')->where('physicalExams.data.0.id', $scheduledPaper->id)
        ->where('physicalExams.data.0.assignment', $assignment->id)->where('physicalExams.data.0.subject', 'English'));
    $this->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('examAssignments.0.physical_exams.0.scheduled_on', '2027-02-01')
        ->where('examAssignments.0.physical_exams.0.instructions', 'Bring a pencil.'));
    $this->post(route('school-academics.physical-exams.store'), [
        'exam_assignment_id' => $assignment->id, 'assessment_code' => 'EOT',
        'exam_date' => '2027-02-02',
    ])->assertSessionHasNoErrors();
    $unusedPaper = \App\Models\InstitutionPhysicalExam::where('teaching_assignment_id', $assignment->id)->where('assessment_code', 'EOT')->sole();
    $physicalList = route('exams.index', ['exam_type' => 'physical']);
    $this->actingAs($admin)->get($physicalList)->assertInertia(fn ($page) => $page
        ->where('managesAcademics', true)->where('physicalExams.data.0.id', $unusedPaper->id)
        ->where('physicalExams.data.0.has_marks', false));
    $this->actingAs($otherSchoolAdmin)->deleteJson(route('school-academics.physical-exams.delete', $unusedPaper))->assertNotFound();
    $this->actingAs($admin)->from($physicalList)->delete(route('school-academics.physical-exams.delete', $unusedPaper))
        ->assertRedirect($physicalList)->assertSessionHas('success');
    $this->assertModelMissing($unusedPaper);
    $this->actingAs($teacher);
    $policy = $period->grading_rules['weighted'];
    $eotOnly = [...$policy, 'assessments' => [['code' => 'EOT', 'maximum' => 100, 'weight' => 100]]];
    $policyUrl = route('school-academics.periods.weighted-policy', $period);
    $this->putJson($policyUrl, $eotOnly)->assertForbidden();
    $this->actingAs($admin)->putJson($policyUrl, $eotOnly)->assertUnprocessable()->assertJsonValidationErrors('assessments');
    $this->actingAs($student)->get(route('student.index', 'exams'))->assertInertia(fn ($page) => $page
        ->where('physicalExams.0.title', 'MOT')->where('physicalExams.0.instructions', 'Bring a pencil.'));

    $this->travelTo(Carbon::parse('2027-03-11 12:00', 'Africa/Kampala'));
    $this->actingAs($student)->postJson($enroll, $registration)->assertUnprocessable()->assertJsonValidationErrors('course_id');
    $window = route('school-academics.periods.marks-window', $period);
    $dates = ['opens' => '2027-03-01T12:00', 'closes' => '2027-03-11T12:00'];
    $this->actingAs($teacher)->putJson($window, $dates)->assertForbidden();
    $this->actingAs($admin)->putJson($window, [...$dates, 'closes' => $dates['opens']])->assertUnprocessable();
    $this->put($window, $dates)->assertSessionHasNoErrors();
    $this->actingAs($teacher)->get(route('school-academics.reports.index'))->assertInertia(fn ($page) => $page
        ->where('examAssignments.0.period_id', $period->id)
        ->where('examAssignments.0.marksRestriction', $period->fresh()->marksRestriction()));
    $this->actingAs($teacher)->postJson(route('school-academics.weighted-marks.save', $assignment), [
        'submit_sheet' => false, 'rows' => [
            ['student_id' => $student->id, 'code' => 'MOT', 'score' => 0, 'state' => 'completed'],
        ],
    ])->assertUnprocessable()->assertJsonValidationErrors('marks_entry');
    expect(InstitutionAcademicMarkSubmission::where('student_id', $student->id)->count())->toBe(0);
    $this->actingAs($admin)->put($window, [...$dates, 'closes' => '2027-03-12T12:00'])->assertSessionHasNoErrors();
    $this->artisan('school:remind-marks')->assertSuccessful();
    $this->artisan('school:remind-marks')->assertSuccessful();
    Notification::assertSentTo($teacher, CourseActivityNotification::class,
        fn ($notice, $channels) => $notice->toArray($teacher)['title'] === 'Marks due within 24 hours'
            && $channels === ['database', 'mail']);
    $this->actingAs($teacher)->post(route('school-academics.weighted-marks.save', $assignment), [
        'submit_sheet' => true, 'rows' => [
            ['student_id' => $student->id, 'code' => 'MOT', 'score' => 88, 'state' => 'completed'],
            ['student_id' => $student->id, 'code' => 'EOT', 'score' => 92, 'state' => 'completed'],
        ],
    ])->assertSessionHasNoErrors();
    $marks = InstitutionAcademicMarkSubmission::where('student_id', $student->id)->pluck('id')->all();
    $overview = app(\App\Services\TeacherMarksDashboard::class);
    $sheets = $overview->summary($teacher, request())['sheets'];
    expect(array_column($sheets, 'pending'))->toBe([1, 1])
        ->and($sheets[0]['url'])->toContain('sheet_assignment='.$assignment->id)
        ->and($overview->summary($student, request()))->toBeNull();
    $sample = InstitutionAcademicMarkSubmission::findOrFail($marks[0]);
    $sample->update(['status' => 'rejected', 'review_note' => 'Check the register.']);
    $returned = collect($overview->summary($teacher, request())['sheets'])->firstWhere('returned', 1);
    expect($returned['note'])->toBe('Check the register.')
        ->and($returned['pending'])->toBe(0);
    $sample->update(['status' => 'submitted', 'review_note' => null]);

    Notification::assertSentToTimes($admin, CourseActivityNotification::class, 1);
    Notification::assertSentTo($admin, CourseActivityNotification::class,
        fn ($notice, $channels) => $channels === ['database', 'mail']
            && $notice->toArray($admin)['title'] === 'Exam marks awaiting review');
    Notification::assertSentToTimes($examsOfficer, CourseActivityNotification::class, 1);
    Notification::assertNotSentTo([$bursar, $otherSchoolAdmin, $student], CourseActivityNotification::class);
    $this->artisan('school:remind-marks')->assertSuccessful();
    Notification::assertSentToTimes($teacher, CourseActivityNotification::class, 2);
    $remind = route('school-academics.weighted-marks.remind-reviewers', $assignment);
    $this->actingAs($bursar)->post($remind)->assertForbidden();
    $fake = Notification::getFacadeRoot();
    Notification::swap($notificationChannel);
    config(['notifications.email_admins' => false]);
    try {
        $this->actingAs($teacher)->post($remind)->assertSessionHas('success', 'Review reminder sent.');
        $alert = $admin->unreadNotifications()->sole();
        expect($alert->data['title'])->toBe('Exam marks awaiting review');
        $this->actingAs($admin)->get($alert->data['url'])->assertInertia(fn ($page) => $page
            ->has('reviewQueue', 2)
            ->where('reviewQueue.0.teaching_assignment_id', $assignment->id));
        expect($otherSchoolAdmin->unreadNotifications()->count())->toBe(0);
    } finally {
        Notification::swap($fake);
        config(['notifications.email_admins' => true]);
    }
    expect($marks)->toHaveCount(2);
    expect($scheduledPaper->fresh()->instructions)->toBe('Bring a pencil.');
    expect(\App\Models\InstitutionPhysicalExam::where('teaching_assignment_id', $assignment->id)->count())->toBe(2);
    $examUrl = route('school-academics.physical-exams.delete', $scheduledPaper);
    $this->actingAs($admin)->get($physicalList)->assertInertia(fn ($page) => $page
        ->where('physicalExams.data.0.has_marks', true)->where('physicalExams.data.1.has_marks', true));
    $this->deleteJson($examUrl)->assertUnprocessable()->assertJsonValidationErrors('exam');
    $this->assertModelExists($scheduledPaper);
    $this->actingAs($student)->deleteJson($examUrl)->assertForbidden();
    $this->actingAs($teacher)->deleteJson($examUrl)->assertUnprocessable()->assertJsonValidationErrors('exam');
    $this->put(route('school-academics.physical-exams.update', $scheduledPaper), [
        'exam_date' => '2027-02-02', 'exam_instructions' => 'Bring a pencil.',
    ])->assertSessionHasNoErrors();
    expect($scheduledPaper->fresh()->scheduled_on->toDateString())->toBe('2027-02-02');
    $this->actingAs($admin)->post(route('school-academics.marksheets.review'), ['marks' => $marks])->assertSessionHasNoErrors();
    Notification::assertSentTo($teacher, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($teacher)['title'] === 'Marks approved');
    expect($overview->summary($teacher, request())['sheets'])->toBeEmpty();
    $this->actingAs($teacher)->post($remind)->assertSessionHasErrors('review_reminder');
    $this->actingAs($admin);
    $ledger = ['student_id' => $student->id, 'academic_period_id' => $period->id];
    $this->post(route('school-academics.reports.compile'), $ledger)->assertSessionHasNoErrors();
    $report = AcademicReport::where('student_id', $student->id)->sole();
    $pdf = route('student.reports.document', [$report, 'pdf' => 1]);
    $this->actingAs($student)->get($pdf)->assertNotFound();
    $release = route('school-academics.reports.approve-and-publish', $report);
    $this->actingAs($admin)->post($release)->assertSessionHasErrors('report');
    $this->post(route('school-academics.reports.submit', $report))->assertSessionHasNoErrors();
    $this->actingAs($teacher)->post($release)->assertForbidden();
    $this->actingAs($bursar)->post($release)->assertForbidden();
    $head = $staff('instructor');
    $this->actingAs($admin)->put(route('institution-access.users.roles.update', $head), [
        'role_ids' => [$school->roles()->where('key', 'headteacher')->sole()->id],
    ])->assertSessionHasNoErrors();
    $this->actingAs($admin)->post($release)->assertForbidden();
    $this->actingAs($examsOfficer)->post($release)->assertForbidden();
    $this->actingAs($head)->post($release)->assertSessionHasNoErrors();
    $this->post($release)->assertSessionHasErrors('report');
    expect($report->fresh()->published_by)->toBe($head->id);
    Notification::assertSentTo($examsOfficer, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($examsOfficer)['title'] === 'Report card awaiting review');
    Notification::assertSentTo($student, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($student)['title'] === 'Report card published');
    expect($report->fresh()->status)->toBe('published')->and($report->results[0]['grade'])->toBe('D1');

    $this->actingAs($bursar)->post(route('school-academics.class-tuition.store'), $tuition)->assertSessionHasNoErrors();
    expect(StudentFeeCharge::where('student_id', $student->id)->count())->toBe(1);
    $this->post(route('school-academics.class-tuition.store'), array_replace($tuition, ['amount_ugx' => 175000]))
        ->assertSessionHasErrors('amount_ugx');
    $this->post(route('school-academics.payments.store'), $ledger + [
        'amount_ugx' => 100000, 'method' => 'bank', 'reference' => 'test-'.$key,
    ])->assertSessionHasNoErrors();
    $this->actingAs($student)->get($pdf)->assertForbidden();
    $temporary = route('school-academics.access-grants.store');
    $exception = ['report_id' => $report->id, 'reason' => 'Approved school leadership arrangement',
        'expires_at' => now()->addDay()->toDateTimeString()];
    $this->actingAs($teacher)->post($temporary, $exception)->assertForbidden();
    $this->actingAs($head)->post($temporary, $exception)->assertSessionHasNoErrors();
    Notification::assertSentTo($student, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($student)['title'] === 'Temporary report access granted');
    Notification::assertSentTo($bursar, CourseActivityNotification::class,
        fn ($notice) => $notice->toArray($bursar)['title'] === 'Report access exception granted');
    Notification::assertNotSentTo($otherSchoolAdmin, CourseActivityNotification::class);
    $this->actingAs($student)->get($pdf)->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect(app(\App\Services\AcademicReportAccessService::class)->accessDecision($student, $period->id)['balance_ugx'])->toBe(50000);
    $this->travel(25)->hours();
    $this->get($pdf)->assertForbidden();
    $policy = ['student_id' => $student->id, 'held' => false, 'reason' => 'Local report journey clearance'];
    $clearance = route('school-academics.periods.individual-policy.update', $period);
    $this->actingAs($bursar)->put($clearance, $policy + ['target' => 66, 'reset' => false])->assertSessionHas('success');
    $this->actingAs($student)->get(route('student.reports.document', $report))->assertOk()->assertSee($student->name);
    $download = $this->get($pdf)->assertOk()->assertHeader('Content-Type', 'application/pdf')
        ->assertHeader('Content-Disposition', 'attachment; filename="report-card.pdf"')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    expect(substr($download->getContent(), 0, 5))->toBe('%PDF-');
    expect(app(\App\Services\AcademicReportAccessService::class)->accessDecision($student, $period->id)['balance_ugx'])->toBe(50000);
    $this->actingAs($bursar)->put($clearance, $policy + ['reset' => true])->assertSessionHas('success');
    $this->actingAs($student)->get($pdf)->assertForbidden();
    $this->actingAs($admin)->post(route('school-academics.payments.store'), $ledger + [
        'amount_ugx' => 50000, 'method' => 'bank', 'reference' => 'final-'.$key,
    ])->assertSessionHasNoErrors();
    $this->actingAs($student)->get($pdf)->assertOk()->assertHeader('Content-Type', 'application/pdf');
});

it('saves school grades once and reuses term fee rules without changing historical reports', function () {
    $school = Institution::factory()->create(['academic_level' => 'primary']);
    $admin = User::factory()->create(['role' => 'admin', 'status' => 1]);
    $admin->institutionMemberships()->firstOrCreate(['institution_id' => $school->id], ['status' => 'active', 'is_default' => true]);
    $policy = \App\Services\WeightedAcademicResults::primaryDefaults();
    $open = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => 'primary', 'starts_on' => today()->subDay(), 'ends_on' => today()->addMonth(),
        'grading_rules' => ['weighted' => $policy],
    ]);
    $locked = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => 'primary', 'starts_on' => today()->subDay(), 'ends_on' => today()->addMonth(),
        'grading_rules' => ['weighted' => $policy],
    ]);
    $learner = User::factory()->create(['role' => 'student']);
    $learner->institutionMemberships()->firstOrCreate(['institution_id' => $school->id], ['status' => 'active', 'is_default' => true]);
    AcademicReport::factory()->create(['institution_id' => $school->id, 'academic_period_id' => $locked->id, 'student_id' => $learner->id]);
    $otherSchool = Institution::factory()->create(['academic_level' => 'primary']);
    $other = AcademicPeriod::factory()->create(['institution_id' => $otherSchool->id, 'level' => 'primary', 'ends_on' => today()->addMonth()]);
    $grading = route('school-academics.grading-scale.update');
    $grades = $policy['grades'];
    $grades[0]['minimum'] = 1;
    $this->actingAs($admin)->putJson($grading, ['bands' => $grades])->assertUnprocessable()->assertJsonValidationErrors('bands');
    $grades[0]['minimum'] = 0;
    $grades[0]['grade'] = 'F';
    $this->put($grading, ['bands' => $grades])->assertSessionHasNoErrors();
    expect($open->fresh()->grading_rules['scale'][0]['grade'])->toBe('F')
        ->and($open->fresh()->grading_rules['weighted']['grades'][0]['grade'])->toBe('F')
        ->and($locked->fresh()->grading_rules['weighted']['grades'][0]['grade'])->toBe('F9')
        ->and($other->fresh()->grading_rules)->toBe([]);
    $this->put(route('school-academics.periods.access-policy.update', $open), [
        'fee_clearance_percentage' => 80, 'online_exam_allowance' => 1, 'physical_results_locked' => false, 'reuse_for_new_periods' => true,
    ])->assertSessionHasNoErrors();
    $this->post(route('school-academics.periods.store'), [
        'name' => 'Next primary term', 'starts_on' => today()->addMonths(2)->toDateString(), 'ends_on' => today()->addMonths(3)->toDateString(),
        'use_primary_weights' => true,
    ])->assertSessionHasNoErrors();
    $new = $school->academicPeriods()->where('name', 'Next primary term')->sole();
    expect($new->grading_rules['scale'][0]['grade'])->toBe('F')
        ->and($new->grading_rules['weighted']['grades'][0]['grade'])->toBe('F')
        ->and($new->fee_clearance_percentage)->toBe(80)
        ->and($new->online_exam_allowance)->toBe(1)
        ->and($locked->fresh()->fee_clearance_percentage)->toBe(100);
});

it('applies distinct tuition to enrolled classes and evaluates the same clearance target against each ledger', function () {
    $school = Institution::factory()->create(['academic_level' => 'primary']);
    $period = AcademicPeriod::factory()->create([
        'institution_id' => $school->id, 'level' => 'primary', 'fee_clearance_percentage' => 80,
        'starts_on' => today()->subDays(3), 'ends_on' => today()->addDays(3),
    ]);
    $join = function (string $role) use ($school): User {
        $user = User::factory()->create(['role' => $role, 'status' => 1]);
        $user->institutionMemberships()->firstOrCreate(['institution_id' => $school->id], ['status' => 'active', 'is_default' => true]);

        return $user;
    };
    $admin = $join('admin');
    $this->actingAs($admin);

    foreach (['P.5' => [800000, 640000, 160000], 'P.7' => [1000000, 800000, 200000]] as $name => [$fees, $paid, $balance]) {
        $student = $join('student');
        $group = InstitutionAcademicGroup::factory()->create([
            'institution_id' => $school->id, 'name' => $name, 'group_type' => 'class', 'level_snapshot' => 'primary',
        ]);
        $learnerAndPeriod = ['academic_period_id' => $period->id, 'student_id' => $student->id];
        $this->post(route('school-academics.rosters.enrollments.store'), $learnerAndPeriod + ['academic_group_id' => $group->id])
            ->assertSessionHasNoErrors();
        $this->post(route('school-academics.class-tuition.store'), [
            'academic_period_id' => $period->id, 'academic_group_id' => $group->id, 'amount_ugx' => $fees,
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_fee_charges', $learnerAndPeriod + ['amount_ugx' => $fees]);
        $this->post(route('school-academics.payments.store'), $learnerAndPeriod + [
            'amount_ugx' => $paid, 'method' => 'bank', 'reference' => 'tuition-'.$group->id,
        ])->assertSessionHasNoErrors();
        $decision = app(\App\Services\AcademicReportAccessService::class)->accessDecision($student, $period->id);
        expect($decision['paid_percentage'])->toBe(80)
            ->and($decision['balance_ugx'])->toBe($balance)
            ->and($decision['financially_cleared'])->toBeTrue();
        $policyUrl = route('school-academics.periods.access-policy.update', $period);
        $settings = ['fee_clearance_percentage' => 80, 'online_exam_allowance' => 0, 'physical_results_locked' => false];
        $this->put($policyUrl, [...$settings, 'report_balance_limit_ugx' => $balance - 1])->assertSessionHasNoErrors();
        $access = app(\App\Services\AcademicReportAccessService::class);
        expect($access->accessDecision($student, $period->id)['accessible'])->toBeFalse();
        $this->put($policyUrl, [...$settings, 'report_balance_limit_ugx' => $balance])->assertSessionHasNoErrors();
        expect($access->accessDecision($student, $period->id)['accessible'])->toBeTrue();
        $this->put($policyUrl, [...$settings, 'report_balance_limit_ugx' => null])->assertSessionHasNoErrors();
    }

    $dashboard = app(\App\Services\TuitionDashboard::class);
    $summary = $dashboard->summary($admin);
    expect($summary['days'])->toHaveCount(30)
        ->and(array_sum(array_column($summary['days'], 'amount')))->toBe(1440000)
        ->and($summary['counts'])->toBe(['full' => 0, 'partial' => 2, 'unpaid' => 0])
        ->and($dashboard->summary($student))->toBeNull();

    $this->get(route('school-academics.index'))->assertInertia(fn ($page) => $page
        ->has('tuitionPlans', 2)->where('tuitionPlans.0.charges_count', 1));
});
