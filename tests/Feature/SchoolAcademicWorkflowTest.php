<?php

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\FeePaymentAllocation;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\Instructor;
use App\Models\ReportAccessRequest;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\OnlineExamAccessService;
use App\Services\SchoolFeeLedgerService;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Exam\Models\Exam;
use Modules\Exam\Models\ExamAttempt;
use Modules\Exam\Models\ExamCategory;
use Modules\Exam\Services\ExamAttemptService;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

uses(RefreshDatabase::class);

it('snapshots automatic and individual staff remarks on a report and hides them until financially accessible', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create(['physical_results_locked' => false]);
    $report = makeSchoolReport($student, $period);
    issueSchoolCharge($student, $period, 100000);
    $this->actingAs($admin)->put(route('school-academics.periods.comment-rules.update', [$period, 'leadership']), [
        'rules' => [['minimum' => 0, 'comment' => 'Keep practising.'], ['minimum' => 80, 'comment' => 'Excellent progress.']],
    ])->assertSessionHasNoErrors();
    $this->put(route('school-academics.reports.comments.update', [$report, 'academics']), [
        'comment' => 'Continue with the advanced assignments.',
    ])->assertSessionHasNoErrors();
    publishSchoolReport($this, $report, $admin);
    expect($report->fresh()->staff_comments)->toMatchArray([
        'leadership' => 'Excellent progress.',
        'academics' => 'Continue with the advanced assignments.',
    ]);
    $this->actingAs($student)->get(route('student.reports.show', $report))
        ->assertOk()->assertInertia(fn (Assert $page) => $page->where('report.staff_comments', null));
    app(SchoolFeeLedgerService::class)->recordConfirmedPayment($student, $period, $admin, 100000, 'cash', 'COMMENT-RELEASE-01');
    $this->get(route('student.reports.show', $report))
        ->assertOk()->assertInertia(fn (Assert $page) => $page->where('report.staff_comments.leadership', 'Excellent progress.'));
});

function publishSchoolReport(TestCase $test, AcademicReport $report, User $admin): void
{
    $test->actingAs($admin)
        ->post(route('school-academics.reports.submit', $report))
        ->assertSessionHasNoErrors();
    $test->post(route('school-academics.reports.approve', $report))
        ->assertSessionHasNoErrors();
    $test->post(route('school-academics.reports.publish', $report))
        ->assertSessionHasNoErrors();
}

function makeSchoolReport(User $student, AcademicPeriod $period): AcademicReport
{
    return AcademicReport::factory()->create([
        'institution_id' => $period->institution_id,
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
        'grading_rules_snapshot' => ['scale' => ['A' => 80]],
        'results' => [['item' => 'Mathematics', 'score' => 82, 'grade' => 'A', 'comment' => 'Strong progress']],
        'summary' => 'A positive term.',
    ]);
}

function issueSchoolCharge(User $student, AcademicPeriod $period, int $amount): StudentFeeCharge
{
    return StudentFeeCharge::factory()->create([
        'institution_id' => $period->institution_id,
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'amount_ugx' => $amount,
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
    ]);
}

function createSchoolOnlineExam(AcademicPeriod $period, string $title): Exam
{
    $teacher = User::factory()->create(['role' => 'instructor']);
    $instructor = Instructor::query()->create([
        'user_id' => $teacher->id,
        'skills' => [],
        'biography' => '',
        'resume' => '',
        'designation' => 'Teacher',
        'status' => 'approved',
        'payout_methods' => [],
    ]);
    $category = ExamCategory::query()->create([
        'title' => 'Institution assessments',
        'slug' => 'institution-assessments-'.str()->uuid(),
        'icon' => 'book-open',
        'status' => true,
    ]);

    return Exam::query()->create([
        'title' => $title,
        'slug' => str()->slug($title).'-'.str()->uuid(),
        'instructor_id' => $instructor->id,
        'exam_category_id' => $category->id,
        'academic_period_id' => $period->id,
        'pricing_type' => 'free',
        'status' => 'published',
        'level' => 'beginner',
        'duration_hours' => 0,
        'duration_minutes' => 30,
        'pass_mark' => 50,
        'total_marks' => 100,
        'max_attempts' => 3,
    ]);
}

it('grades an enrolled learner online and includes the earned marks in their period results', function () {
    $student = User::factory()->create(['role' => 'student']);
    $period = AcademicPeriod::factory()->create();
    $exam = createSchoolOnlineExam($period, 'Science final');
    \Modules\Exam\Models\ExamEnrollment::create(['user_id' => $student->id, 'exam_id' => $exam->id, 'enrollment_type' => 'free', 'entry_date' => now()]);
    $question = $exam->questions()->create(['title' => 'Choose the planet', 'question_type' => 'multiple_choice', 'marks' => 100]);
    $option = $question->question_options()->create(['option_text' => 'Mars', 'is_correct' => true]);
    $this->actingAs($student)->post(route('exam-attempts.start', $exam), ['exam_id' => $exam->id])->assertSessionHasNoErrors();
    $attempt = ExamAttempt::where('user_id', $student->id)->firstOrFail();
    $this->post(route('exam-attempts.submit', $attempt), [
        'exam_attempt_id' => $attempt->id,
        'answers' => [['exam_question_id' => $question->id, 'answer_data' => ['selected_option_id' => $option->id]]],
    ])->assertSessionHasNoErrors();
    expect($attempt->fresh()->status)->toBe('completed')
        ->and(app(OnlineExamAccessService::class)->reportResults($student, $period->id)[0]['score'])->toBe(100.0);
});

it('holds a published report while fees remain and releases it after verified payments', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create();
    issueSchoolCharge($student, $period, 600000);
    $report = makeSchoolReport($student, $period);

    publishSchoolReport($this, $report, $admin);

    $paymentDetails = ['student_id' => $student->id, 'academic_period_id' => $period->id];
    $summary = route('school-academics.payments.summary', $paymentDetails);
    $this->actingAs($admin)->getJson($summary)->assertOk()
        ->assertJsonPath('charged_ugx', 600000)->assertJsonPath('available_ugx', 600000);
    $this->actingAs($student)->getJson($summary)->assertForbidden();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/report')
            ->where('access.balance_ugx', 600000)
            ->where('report.results', null));

    $this->get(route('student.index', ['tab' => 'reports']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/index')
            ->where('academicReports.0.access.accessible', false)
            ->where('academicReports.0.summary', null));

    $this->get(route('student.reports.download', $report))->assertForbidden();

    $this->post(route('student.fees.payments.store'), [
        'academic_period_id' => $period->id,
        'amount_ugx' => 250000,
        'reference' => 'MOMO-UG-001',
    ])->assertSessionHasNoErrors();

    $pendingPayment = StudentFeePayment::query()->where('reference', 'MOMO-UG-001')->firstOrFail();
    expect($pendingPayment->status)->toBe('pending');
    $statement = app(SchoolFeeLedgerService::class)->statement($student, $period->id);
    expect($statement['student_name'])->toBe($student->name)
        ->and($statement['totals'])
        ->toMatchArray(['paid_ugx' => 0, 'balance_ugx' => 600000, 'pending_ugx' => 250000]);

    $this->post(route('student.fees.payments.store'), [
        'academic_period_id' => $period->id,
        'amount_ugx' => 250000,
        'reference' => 'MOMO-UG-001',
    ])->assertSessionHasNoErrors();
    expect(StudentFeePayment::query()->where('reference', 'MOMO-UG-001')->count())->toBe(1);

    $this->actingAs($admin)->getJson($summary)->assertOk()
        ->assertJsonPath('balance_ugx', 600000)->assertJsonPath('pending_ugx', 250000)
        ->assertJsonPath('available_ugx', 350000);
    $this->postJson(route('school-academics.payments.store'), $paymentDetails + [
        'amount_ugx' => 350001, 'method' => 'bank', 'reference' => 'OVER-AVAILABLE',
    ])->assertUnprocessable()->assertJsonValidationErrors('amount_ugx');

    $this->actingAs($admin)
        ->post(route('school-academics.payments.confirm', $pendingPayment))
        ->assertSessionHasNoErrors();
    $this->post(route('school-academics.payments.confirm', $pendingPayment))
        ->assertSessionHasNoErrors();

    expect(FeePaymentAllocation::query()
        ->where('student_fee_payment_id', $pendingPayment->id)
        ->sum('amount_ugx'))->toBe(250000);

    $this->getJson($summary)->assertOk()->assertJsonPath('paid_ugx', 250000)
        ->assertJsonPath('pending_ugx', 0)->assertJsonPath('available_ugx', 350000);

    $this->post(route('school-academics.payments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'amount_ugx' => 350000,
        'method' => 'mobile_money',
        'reference' => 'MOMO-UG-002',
    ])->assertSessionHasNoErrors();

    $this->getJson($summary)->assertOk()->assertJsonPath('available_ugx', 0);

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/report')
            ->where('access.balance_ugx', 0)
            ->where('report.results.0.item', 'Mathematics'));
});

it('requires an explicit institution level and snapshots it on new academic periods', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $periodData = [
        'name' => 'Semester One',
        'starts_on' => '2026-01-01',
        'ends_on' => '2026-06-30',
        'grading_rules' => '{"A":80,"B":70}',
    ];

    $this->actingAs($admin)
        ->post(route('school-academics.periods.store'), $periodData)
        ->assertSessionHasErrors('institution_level');

    expect(AcademicPeriod::query()->count())->toBe(0);

    $this->put(route('academic-terminology.update'), [
        'singular' => 'Learning Area',
        'plural' => 'Learning Areas',
        'level' => 'tertiary',
    ])->assertSessionHasNoErrors();

    $this->post(route('school-academics.periods.store'), $periodData)
        ->assertSessionHasNoErrors();

    $period = AcademicPeriod::query()->firstOrFail();
    expect($period->level)->toBe('tertiary')
        ->and($period->grading_rules)->toBe(['A' => 80, 'B' => 70]);

    $this->put(route('academic-terminology.update'), [
        'singular' => 'Learning Area',
        'plural' => 'Learning Areas',
        'level' => 'primary',
    ])->assertSessionHasNoErrors();

    expect($period->fresh()->level)->toBe('tertiary');
});

it('grants period-scoped temporary access with an expiry and protects direct downloads', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create();
    issueSchoolCharge($student, $period, 100000);
    $report = makeSchoolReport($student, $period);
    publishSchoolReport($this, $report, $admin);

    $this->actingAs($student)
        ->post(route('student.reports.clearance-requests.store', $period->id), [
            'reason' => 'I need this report for a scholarship application.',
        ])
        ->assertSessionHasNoErrors();

    $accessRequest = ReportAccessRequest::query()->firstOrFail();
    expect($accessRequest->status)->toBe('pending');

    $this->actingAs($admin)
        ->post(route('school-academics.access-requests.decision', $accessRequest), [
            'decision' => 'approve',
            'expires_at' => now()->addDay()->toDateTimeString(),
            'decision_reason' => 'Approved for the scholarship application.',
        ])
        ->assertSessionHasNoErrors();

    expect($accessRequest->fresh()->status)->toBe('approved')
        ->and($accessRequest->fresh()->expires_at)->not->toBeNull();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.accessible', true)
            ->where('report.results.0.grade', 'A'));

    $download = $this->get(route('student.reports.download', $report))->assertDownload("academic-report-{$report->id}.csv");
    expect($download->streamedContent())->toContain('Mathematics', '82', 'A');

    $this->travel(2)->days();
    $this->get(route('student.reports.download', $report))->assertForbidden();
});

it('applies the bursar fee target and keeps physical visibility independent from digital grants', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create([
        'fee_clearance_percentage' => 75,
        'physical_results_locked' => false,
    ]);
    issueSchoolCharge($student, $period, 600000);
    $report = makeSchoolReport($student, $period);
    publishSchoolReport($this, $report, $admin);

    $this->actingAs($admin)
        ->post(route('school-academics.payments.store'), [
            'student_id' => $student->id,
            'academic_period_id' => $period->id,
            'amount_ugx' => 300000,
            'method' => 'bank',
            'reference' => 'BANK-TARGET-1',
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.paid_percentage', 50)
            ->where('access.clearance_percentage', 75)
            ->where('access.financially_cleared', false)
            ->where('access.accessible', false));

    $this->actingAs($admin)
        ->post(route('school-academics.access-grants.store'), [
            'report_id' => $report->id,
            'reason' => 'Approved emergency access for the scholarship application.',
            'expires_at' => now()->addDay()->toDateTimeString(),
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.balance_ugx', 300000)
            ->where('access.financially_cleared', false)
            ->where('access.accessible', true));

    $period->update(['physical_results_locked' => true]);
    $this->get(route('student.reports.show', $report))
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.physical_results_locked', true)
            ->where('access.accessible', false)
            ->where('report.results', null));
});

it('keeps allowed online exams available while locking every result on the report card until clearance', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create([
        'fee_clearance_percentage' => 100,
        'online_exam_allowance' => 1,
    ]);
    issueSchoolCharge($student, $period, 100000);
    $firstExam = createSchoolOnlineExam($period, 'Mathematics Online Assessment');
    $secondExam = createSchoolOnlineExam($period, 'Science Online Assessment');
    $attempts = app(ExamAttemptService::class);

    $firstAttempt = $attempts->startAttempt($student, $firstExam);
    expect($firstAttempt)->toBeInstanceOf(ExamAttempt::class);

    expect(fn () => $attempts->startAttempt($student, $secondExam))
        ->toThrow(ValidationException::class);

    $sameExamRetry = $attempts->startAttempt($student, $firstExam);
    expect($sameExamRetry?->attempt_number)->toBe(2);

    $firstAttempt->update([
        'status' => 'completed',
        'obtained_marks' => 80,
        'end_time' => now(),
    ]);

    $onlineResults = app(OnlineExamAccessService::class)->reportResults($student, $period->id);
    expect($onlineResults)->toHaveCount(1)
        ->and($onlineResults[0])->toMatchArray([
            'exam' => 'Mathematics Online Assessment',
            'score' => 80.0,
            'total_marks' => 100.0,
        ]);

    $report = makeSchoolReport($student, $period);
    $report->update([
        'online_results' => app(OnlineExamAccessService::class)
            ->snapshotResults($student, $period->id),
    ]);
    publishSchoolReport($this, $report, $admin);
    $sameExamRetry->update([
        'status' => 'completed',
        'obtained_marks' => 98,
        'end_time' => now(),
    ]);

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.accessible', false)
            ->where('report.results', null)
            ->has('report.online_results', 0));

    $this->get(route('student.reports.download', $report))->assertForbidden();

    app(SchoolFeeLedgerService::class)->recordConfirmedPayment(
        $student,
        $period,
        $admin,
        100000,
        'bank',
        'BANK-ONLINE-CLEARANCE-1',
    );

    $this->get(route('student.reports.show', $report))->assertInertia(fn (Assert $page) => $page
        ->where('access.accessible', true)
        ->where('report.online_results.0.score', 80));
    $download = $this->get(route('student.reports.download', $report))
        ->assertDownload("academic-report-{$report->id}.csv");
    expect($download->streamedContent())
        ->toContain('Online exam results', 'Mathematics Online Assessment', 'Strong progress');

    expect($attempts->startAttempt($student, $secondExam))->toBeInstanceOf(ExamAttempt::class);
});

it('re-holds a published report after a payment reversal', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create();
    issueSchoolCharge($student, $period, 600000);
    $report = makeSchoolReport($student, $period);
    publishSchoolReport($this, $report, $admin);

    $this->actingAs($admin)
        ->post(route('school-academics.payments.store'), [
            'student_id' => $student->id,
            'academic_period_id' => $period->id,
            'amount_ugx' => 600000,
            'method' => 'bank',
            'reference' => 'BANK-REVERSAL-1',
        ])
        ->assertSessionHasNoErrors();

    $payment = StudentFeePayment::query()->where('reference', 'BANK-REVERSAL-1')->firstOrFail();
    $this->post(route('school-academics.payments.reverse', $payment), [
        'reason' => 'Bank confirmed the transfer was returned.',
    ])->assertSessionHasNoErrors();
    $this->post(route('school-academics.payments.reverse', $payment), [
        'reason' => 'Duplicate reversal notification.',
    ])->assertSessionHasNoErrors();

    expect($payment->fresh()->status)->toBe('reversed')
        ->and(app(SchoolFeeLedgerService::class)->statement($student, $period->id)['totals']['balance_ugx'])->toBe(600000);

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.balance_ugx', 600000)
            ->where('report.results', null));
});

it('does not expose another student report or accept clearance without publication', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $otherStudent = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create();
    issueSchoolCharge($student, $period, 100000);
    $report = makeSchoolReport($otherStudent, $period);

    $this->actingAs($student)
        ->get(route('student.reports.show', $report))
        ->assertNotFound();

    $this->post(route('student.reports.clearance-requests.store', $period->id), [
        'reason' => 'Please allow me to see my report for a meeting.',
    ])->assertNotFound();

    expect(ReportAccessRequest::query()->count())->toBe(0);

    $this->actingAs($admin)
        ->post(route('school-academics.reports.approve', $report))
        ->assertSessionHasErrors('report');
});

it('isolates finance periods and reports between institutions', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $otherInstitution = Institution::factory()->create(['academic_level' => 'primary']);
    $otherStudent = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    InstitutionMembership::factory()->create([
        'institution_id' => $otherInstitution->id,
        'user_id' => $otherStudent->id,
        'is_default' => true,
    ]);

    $otherPeriod = AcademicPeriod::factory()->create([
        'institution_id' => $otherInstitution->id,
        'level' => 'primary',
    ]);
    $otherCharge = issueSchoolCharge($otherStudent, $otherPeriod, 100000);
    $otherReport = makeSchoolReport($otherStudent, $otherPeriod);
    $otherReport->update([
        'status' => 'published',
        'published_at' => now(),
    ]);
    $otherPayment = StudentFeePayment::factory()->create([
        'institution_id' => $otherInstitution->id,
        'student_id' => $otherStudent->id,
        'academic_period_id' => $otherPeriod->id,
        'reference' => 'OTHER-INSTITUTION-PENDING',
    ]);

    expect(fn () => app(SchoolFeeLedgerService::class)
        ->statement($student, $otherPeriod->id))
        ->toThrow(HttpException::class);

    $this->actingAs($student)
        ->get(route('student.reports.show', $otherReport))
        ->assertNotFound();

    $this->actingAs($admin)
        ->post(route('school-academics.payments.confirm', $otherPayment))
        ->assertNotFound();

    $localPeriod = AcademicPeriod::factory()->create([
        'institution_id' => $student->institutionMemberships()->firstOrFail()->institution_id,
    ]);
    $localCharge = issueSchoolCharge($student, $localPeriod, 100000);
    $localPayment = StudentFeePayment::factory()->create([
        'institution_id' => $localPeriod->institution_id,
        'student_id' => $student->id,
        'academic_period_id' => $localPeriod->id,
    ]);

    expect(fn () => FeePaymentAllocation::factory()->create([
        'institution_id' => $localPeriod->institution_id,
        'student_fee_payment_id' => $localPayment->id,
        'student_fee_charge_id' => $otherCharge->id,
    ]))->toThrow(QueryException::class);
});

it('releases a held physical report only within the individual bursar balance allowance', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create();
    $period = AcademicPeriod::factory()->create(['physical_results_locked' => true, 'fee_clearance_percentage' => 100]);
    issueSchoolCharge($student, $period, 250000);
    $report = makeSchoolReport($student, $period);
    publishSchoolReport($this, $report, $admin);
    $this->actingAs($admin)->post(route('school-academics.access-grants.store'), [
        'report_id' => $report->id, 'reason' => 'Approved payment arrangement', 'expires_at' => now()->addDay()->toDateTimeString(),
        'balance_ceiling_ugx' => 250000,
    ])->assertSessionHasNoErrors();
    $service = app(AcademicReportAccessService::class);
    expect($service->accessDecision($student, $period->id)['accessible'])->toBeTrue();
    issueSchoolCharge($student, $period, 1);
    expect($service->accessDecision($student, $period->id)['accessible'])->toBeFalse();
    $service->grantTemporaryAccess($student, $period->id, $admin, 'Revised payment arrangement', now()->addDay()->toDateTimeString(), 260000);
    expect($service->accessDecision($student, $period->id)['accessible'])->toBeTrue();
    $service->grantTemporaryAccess($student, $period->id, $admin, 'Revised individual balance limit', now()->addDay()->toDateTimeString(), 100000);
    expect($service->accessDecision($student, $period->id)['accessible'])->toBeFalse();
});
