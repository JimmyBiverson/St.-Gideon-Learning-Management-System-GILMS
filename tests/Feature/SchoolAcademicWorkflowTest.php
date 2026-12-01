<?php

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\FeePaymentAllocation;
use App\Models\ReportAccessRequest;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\AcademicTerminology;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

uses(RefreshDatabase::class);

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
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'amount_ugx' => $amount,
        'period_name_snapshot' => $period->name,
        'level_snapshot' => $period->level,
    ]);
}

it('holds a published report while fees remain and releases it after verified payments', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student', 'status' => 1, 'email_verified_at' => now()]);
    $period = AcademicPeriod::factory()->create();
    issueSchoolCharge($student, $period, 600000);
    $report = makeSchoolReport($student, $period);

    publishSchoolReport($this, $report, $admin);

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
    $statement = app(App\Services\SchoolFeeLedgerService::class)->statement($student, $period->id);
    expect($statement['student_name'])->toBe($student->name)
        ->and($statement['totals'])
        ->toMatchArray(['paid_ugx' => 0, 'balance_ugx' => 600000, 'pending_ugx' => 250000]);

    $this->post(route('student.fees.payments.store'), [
        'academic_period_id' => $period->id,
        'amount_ugx' => 250000,
        'reference' => 'MOMO-UG-001',
    ])->assertSessionHasNoErrors();
    expect(StudentFeePayment::query()->where('reference', 'MOMO-UG-001')->count())->toBe(1);

    $this->actingAs($admin)
        ->post(route('school-academics.payments.confirm', $pendingPayment))
        ->assertSessionHasNoErrors();
    $this->post(route('school-academics.payments.confirm', $pendingPayment))
        ->assertSessionHasNoErrors();

    expect(FeePaymentAllocation::query()
        ->where('student_fee_payment_id', $pendingPayment->id)
        ->sum('amount_ugx'))->toBe(250000);

    $this->post(route('school-academics.payments.store'), [
        'student_id' => $student->id,
        'academic_period_id' => $period->id,
        'amount_ugx' => 350000,
        'method' => 'mobile_money',
        'reference' => 'MOMO-UG-002',
    ])->assertSessionHasNoErrors();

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

    app(AcademicTerminology::class)->save([
        'singular' => 'Learning Area',
        'plural' => 'Learning Areas',
        'level' => 'tertiary',
    ]);

    $this->post(route('school-academics.periods.store'), $periodData)
        ->assertSessionHasNoErrors();

    $period = AcademicPeriod::query()->firstOrFail();
    expect($period->level)->toBe('tertiary')
        ->and($period->grading_rules)->toBe(['A' => 80, 'B' => 70]);

    app(AcademicTerminology::class)->save([
        'singular' => 'Learning Area',
        'plural' => 'Learning Areas',
        'level' => 'primary',
    ]);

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
        ->and(app(App\Services\SchoolFeeLedgerService::class)->statement($student, $period->id)['totals']['balance_ugx'])->toBe(600000);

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
