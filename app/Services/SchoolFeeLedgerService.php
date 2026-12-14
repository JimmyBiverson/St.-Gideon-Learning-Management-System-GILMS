<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\FeePaymentAllocation;
use App\Models\Institution;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\InstitutionRoleAccess;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SchoolFeeLedgerService
{
    public function __construct(private InstitutionRoleAccess $institutionAccess) {}

    public function statement(User $student, ?int $periodId = null): array
    {
        return $this->statementForInstitution($student, $periodId, $this->institutionIdFor($student));
    }

    public function paymentSummary(User $student, AcademicPeriod $period): array
    {
        $institutionId = $this->assertStudentPeriodInstitution($student, $period);
        $totals = $this->statementForInstitution($student, $period->id, $institutionId)['totals'];
        $totals['available_ugx'] = max(0, $totals['balance_ugx'] - $totals['pending_ugx']);

        return $totals;
    }

    private function statementForInstitution(User $student, ?int $periodId, int $institutionId): array
    {
        $periods = AcademicPeriod::query()
            ->where('institution_id', $institutionId)
            ->orderByDesc('starts_on')
            ->orderByDesc('id')
            ->get(['id', 'name', 'level', 'starts_on', 'ends_on']);

        $period = $periodId
            ? $periods->firstWhere('id', $periodId)
            : $periods->first();

        if ($periodId !== null && $period === null) {
            abort(404);
        }

        $charges = $period
            ? StudentFeeCharge::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->orderBy('id')
                ->get()
            : new Collection;

        $paidByCharge = $charges->isEmpty()
            ? collect()
            : FeePaymentAllocation::query()
                ->whereIn('student_fee_charge_id', $charges->modelKeys())
                ->whereHas('payment', fn ($query) => $query->where('status', 'confirmed'))
                ->selectRaw('student_fee_charge_id, SUM(amount_ugx) as paid_ugx')
                ->groupBy('student_fee_charge_id')
                ->pluck('paid_ugx', 'student_fee_charge_id');

        $charges = $charges->map(function (StudentFeeCharge $charge) use ($paidByCharge): array {
            $paid = (int) ($paidByCharge[$charge->id] ?? 0);

            return [
                'id' => $charge->id,
                'description' => $charge->description,
                'amount_ugx' => $charge->amount_ugx,
                'paid_ugx' => $paid,
                'balance_ugx' => max(0, $charge->amount_ugx - $paid),
                'due_on' => $charge->due_on?->toDateString(),
                'period_name' => $charge->period_name_snapshot,
                'level' => $charge->level_snapshot,
            ];
        });

        $payments = $period
            ? StudentFeePayment::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->latest('id')
                ->get(['id', 'reference', 'method', 'status', 'amount_ugx', 'created_at'])
                ->map(fn (StudentFeePayment $payment): array => [
                    'id' => $payment->id,
                    'reference' => $payment->reference,
                    'method' => $payment->method,
                    'status' => $payment->status,
                    'amount_ugx' => $payment->amount_ugx,
                    'created_at' => $payment->created_at?->toDateString(),
                ])
            : collect();

        $total = (int) $charges->sum('amount_ugx');
        $paid = (int) $charges->sum('paid_ugx');

        return [
            'student_name' => $student->name,
            'periods' => $periods->map(fn (AcademicPeriod $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'level' => $item->level,
                'starts_on' => $item->starts_on->toDateString(),
                'ends_on' => $item->ends_on->toDateString(),
            ])->values(),
            'selected_period' => $period ? [
                'id' => $period->id,
                'name' => $period->name,
                'level' => $period->level,
            ] : null,
            'charges' => $charges->values(),
            'payments' => $payments->values(),
            'totals' => [
                'charged_ugx' => $total,
                'paid_ugx' => $paid,
                'balance_ugx' => max(0, $total - $paid),
                'pending_ugx' => (int) $payments
                    ->where('status', 'pending')
                    ->sum('amount_ugx'),
            ],
        ];
    }

    public function issueCharge(
        User $student,
        AcademicPeriod $period,
        User $issuedBy,
        string $description,
        int $amountUgx,
        ?string $dueOn,
        ?int $tuitionPlanId = null,
    ): StudentFeeCharge {
        return DB::transaction(function () use ($student, $period, $issuedBy, $description, $amountUgx, $dueOn, $tuitionPlanId): StudentFeeCharge {
            $institutionId = $this->assertStudentPeriodInstitution($student, $period);
            User::query()->lockForUpdate()->findOrFail($student->id);

            return StudentFeeCharge::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'issued_by' => $issuedBy->id,
                'class_tuition_plan_id' => $tuitionPlanId,
                'description' => $description,
                'amount_ugx' => $amountUgx,
                'due_on' => $dueOn,
                'period_name_snapshot' => $period->name,
                'level_snapshot' => $period->level,
            ]);
        });
    }

    public function requestMobilePayment(
        User $student,
        AcademicPeriod $period,
        int $amountUgx,
        string $reference,
    ): StudentFeePayment {
        return $this->recordPendingPayment(
            $student,
            $period,
            $amountUgx,
            'mobile_money',
            $reference,
        );
    }

    public function recordPendingPayment(
        User $student,
        AcademicPeriod $period,
        int $amountUgx,
        string $method,
        string $reference,
    ): StudentFeePayment {
        return DB::transaction(function () use ($student, $period, $amountUgx, $method, $reference): StudentFeePayment {
            $institutionId = $this->assertStudentPeriodInstitution($student, $period);
            User::query()->lockForUpdate()->findOrFail($student->id);

            $existing = StudentFeePayment::query()
                ->where('institution_id', $institutionId)
                ->where('reference', $reference)
                ->first();
            if ($existing) {
                if (
                    $existing->student_id === $student->id
                    && $existing->academic_period_id === $period->id
                    && $existing->amount_ugx === $amountUgx
                    && $existing->method === $method
                    && in_array($existing->status, ['pending', 'confirmed'], true)
                ) {
                    return $existing;
                }

                throw ValidationException::withMessages([
                    'reference' => 'This payment reference has already been used.',
                ]);
            }

            $this->assertPaymentFits($student, $period, $amountUgx);

            return StudentFeePayment::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'reference' => $reference,
                'method' => $method,
                'status' => 'pending',
                'amount_ugx' => $amountUgx,
            ]);
        });
    }

    public function recordConfirmedPayment(
        User $student,
        AcademicPeriod $period,
        User $confirmedBy,
        int $amountUgx,
        string $method,
        string $reference,
    ): StudentFeePayment {
        return DB::transaction(function () use ($student, $period, $confirmedBy, $amountUgx, $method, $reference): StudentFeePayment {
            $institutionId = $this->assertStudentPeriodInstitution($student, $period);
            User::query()->lockForUpdate()->findOrFail($student->id);

            $existing = StudentFeePayment::query()
                ->where('institution_id', $institutionId)
                ->where('reference', $reference)
                ->first();
            if ($existing) {
                if (
                    $existing->student_id === $student->id
                    && $existing->academic_period_id === $period->id
                    && $existing->amount_ugx === $amountUgx
                    && $existing->method === $method
                    && $existing->status === 'confirmed'
                ) {
                    return $existing;
                }

                throw ValidationException::withMessages([
                    'reference' => 'This payment reference has already been used.',
                ]);
            }

            $this->assertPaymentFits($student, $period, $amountUgx);
            $payment = StudentFeePayment::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'reference' => $reference,
                'method' => $method,
                'status' => 'pending',
                'amount_ugx' => $amountUgx,
            ]);

            return $this->confirmWithinTransaction($payment, $confirmedBy);
        });
    }

    public function confirmPayment(int $paymentId, User $confirmedBy): StudentFeePayment
    {
        $institutionId = $this->institutionIdFor($confirmedBy);
        $payment = StudentFeePayment::query()
            ->where('institution_id', $institutionId)
            ->findOrFail($paymentId);

        return DB::transaction(function () use ($payment, $confirmedBy): StudentFeePayment {
            User::query()->lockForUpdate()->findOrFail($payment->student_id);
            $lockedPayment = StudentFeePayment::query()
                ->where('institution_id', $payment->institution_id)
                ->lockForUpdate()
                ->findOrFail($payment->id);

            return $this->confirmWithinTransaction($lockedPayment, $confirmedBy);
        });
    }

    private function assertPaymentFits(User $student, AcademicPeriod $period, int $amountUgx): void
    {
        if ($amountUgx > $this->paymentSummary($student, $period)['available_ugx']) {
            throw ValidationException::withMessages([
                'amount_ugx' => 'The payment cannot exceed the remaining balance after pending payments. Confirm existing receipts in Payment reconciliation.',
            ]);
        }
    }

    public function reversePayment(int $paymentId, User $reversedBy, string $reason): StudentFeePayment
    {
        $institutionId = $this->institutionIdFor($reversedBy);
        $payment = StudentFeePayment::query()
            ->where('institution_id', $institutionId)
            ->findOrFail($paymentId);

        return DB::transaction(function () use ($payment, $reversedBy, $reason): StudentFeePayment {
            User::query()->lockForUpdate()->findOrFail($payment->student_id);
            $lockedPayment = StudentFeePayment::query()
                ->where('institution_id', $payment->institution_id)
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status === 'reversed') {
                return $lockedPayment;
            }

            if ($lockedPayment->status !== 'confirmed') {
                throw ValidationException::withMessages([
                    'payment' => 'Only confirmed payments can be reversed.',
                ]);
            }

            $lockedPayment->update([
                'status' => 'reversed',
                'reversed_by' => $reversedBy->id,
                'reversed_at' => now(),
                'reversal_reason' => $reason,
            ]);

            return $lockedPayment->refresh();
        });
    }

    private function confirmWithinTransaction(StudentFeePayment $payment, User $confirmedBy): StudentFeePayment
    {
        if ($payment->status === 'confirmed') {
            return $payment;
        }

        if ($payment->status !== 'pending') {
            throw ValidationException::withMessages([
                'payment' => 'This payment is no longer pending confirmation.',
            ]);
        }

        $balance = $this->statementForInstitution(
            $payment->student,
            $payment->academic_period_id,
            $payment->institution_id,
        )['totals']['balance_ugx'];

        if ($payment->amount_ugx > $balance) {
            throw ValidationException::withMessages([
                'payment' => 'The payment exceeds the current outstanding balance. Review the ledger before confirming it.',
            ]);
        }

        $payment->update([
            'status' => 'confirmed',
            'confirmed_by' => $confirmedBy->id,
            'confirmed_at' => now(),
        ]);

        $remaining = $payment->amount_ugx;
        $charges = StudentFeeCharge::query()
            ->where('institution_id', $payment->institution_id)
            ->where('student_id', $payment->student_id)
            ->where('academic_period_id', $payment->academic_period_id)
            ->orderBy('id')
            ->get();

        foreach ($charges as $charge) {
            if ($remaining === 0) {
                break;
            }

            $paid = (int) FeePaymentAllocation::query()
                ->where('student_fee_charge_id', $charge->id)
                ->whereHas('payment', fn ($query) => $query->where('status', 'confirmed'))
                ->sum('amount_ugx');
            $chargeBalance = max(0, $charge->amount_ugx - $paid);
            $allocation = min($remaining, $chargeBalance);

            if ($allocation > 0) {
                FeePaymentAllocation::query()->create([
                    'institution_id' => $payment->institution_id,
                    'student_fee_payment_id' => $payment->id,
                    'student_fee_charge_id' => $charge->id,
                    'amount_ugx' => $allocation,
                ]);
                $remaining -= $allocation;
            }
        }

        if ($remaining !== 0) {
            throw ValidationException::withMessages([
                'payment' => 'The payment could not be fully allocated to the outstanding charges.',
            ]);
        }

        return $payment->refresh();
    }

    private function assertStudentPeriodInstitution(User $student, AcademicPeriod $period): int
    {
        abort_unless($student->institutionMemberships()
            ->where('institution_id', $period->institution_id)
            ->where('status', 'active')
            ->exists(), 404);

        return $period->institution_id;
    }

    private function institutionIdFor(User $user): int
    {
        $membership = $this->institutionAccess->currentMembership($user, request());
        abort_unless($membership?->institution instanceof Institution, 404);

        return $membership->institution_id;
    }
}
