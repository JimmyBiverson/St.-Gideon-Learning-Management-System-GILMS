<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\FeePaymentAllocation;
use App\Models\StudentFeeCharge;
use App\Models\User;

class TuitionDashboard
{
    public function __construct(private InstitutionRoleAccess $access) {}

    public function summary(User $user): ?array
    {
        $school = $this->access->currentMembership($user, request())?->institution;
        if (! $school || ! $this->access->hasPermission($user, 'finance.statements.view', $school, request())) {
            return null;
        }

        $zone = config('app.academic_timezone', 'Africa/Kampala');
        $today = today($zone);
        $tuition = StudentFeeCharge::where('institution_id', $school->id)
            ->whereNotNull('class_tuition_plan_id');
        $term = AcademicPeriod::where('institution_id', $school->id)
            ->where('starts_on', '<=', $today->toDateString())
            ->where('ends_on', '>=', $today->toDateString())
            ->whereIn('id', (clone $tuition)->select('academic_period_id'))
            ->orderByDesc('starts_on')->orderByDesc('id')->first();

        $allocations = FeePaymentAllocation::query()
            ->join('student_fee_payments as payments', 'payments.id', '=', 'fee_payment_allocations.student_fee_payment_id')
            ->where('payments.institution_id', $school->id)
            ->where('payments.status', 'confirmed');

        $start = $today->copy()->subDays(29);
        // The ledger stores confirmation timestamps in application time.
        $offset = $today->getOffset() - now()->getOffset();
        $day = match ($allocations->getConnection()->getDriverName()) {
            'sqlite' => "DATE(payments.confirmed_at, '{$offset} seconds')",
            default => "DATE(DATE_ADD(payments.confirmed_at, INTERVAL {$offset} SECOND))",
        };
        $daily = (clone $allocations)
            ->whereIn('student_fee_charge_id', (clone $tuition)->select('id'))
            ->whereBetween('payments.confirmed_at', [$start->copy()->setTimezone(config('app.timezone')), now()])
            ->selectRaw("{$day} as day, SUM(fee_payment_allocations.amount_ugx) as collected")
            ->groupByRaw($day)->pluck('collected', 'day');

        $days = [];
        for ($date = $start; $date <= $today; $date = $date->addDay()) {
            $days[] = ['date' => $date->toDateString(), 'amount' => (int) $daily->get($date->toDateString(), 0)];
        }

        $counts = ['full' => 0, 'partial' => 0, 'unpaid' => 0];
        if ($term) {
            $paid = $allocations->selectRaw('student_fee_charge_id, SUM(fee_payment_allocations.amount_ugx) as total')
                ->where('payments.academic_period_id', $term->id)->groupBy('student_fee_charge_id');
            $balances = $tuition->where('academic_period_id', $term->id)
                ->leftJoinSub($paid, 'paid', 'paid.student_fee_charge_id', '=', 'student_fee_charges.id')
                ->selectRaw('student_id, SUM(amount_ugx) as billed, SUM(COALESCE(paid.total, 0)) as received')
                ->groupBy('student_id')->toBase();
            foreach ($balances->cursor() as $row) {
                $counts[$row->received >= $row->billed ? 'full' : ($row->received > 0 ? 'partial' : 'unpaid')]++;
            }
        }

        return ['days' => $days, 'term' => $term?->name, 'counts' => $counts];
    }
}
