<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\ClassTuitionPlan;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionAcademicGroup;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ClassTuitionService
{
    public function __construct(private SchoolFeeLedgerService $ledger) {}

    public function save(AcademicPeriod $period, InstitutionAcademicGroup $group, User $actor, int $amount, ?string $dueOn): int
    {
        return DB::transaction(function () use ($period, $group, $actor, $amount, $dueOn): int {
            $locked = AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $plan = ClassTuitionPlan::firstOrNew(['academic_period_id' => $locked->id, 'academic_group_id' => $group->id]);
            if ($plan->exists && $plan->charges()->exists()
                && ($plan->amount_ugx !== $amount || $plan->due_on?->toDateString() !== $dueOn)) {
                throw ValidationException::withMessages([
                    'amount_ugx' => 'This tuition has already been issued. Its amount and due date are locked to preserve learner statements.',
                ]);
            }
            $plan->fill(['issued_by' => $actor->id, 'amount_ugx' => $amount, 'due_on' => $dueOn])->save();

            $issued = 0;
            $locked->enrollments()->where('status', 'active')->where('academic_group_id', $group->id)
                ->whereHas('student', fn ($student) => $student->active()->whereHas('institutionMemberships',
                    fn ($membership) => $membership->where('institution_id', $locked->institution_id)->where('status', 'active')))
                ->chunkById(100, function ($placements) use (&$issued, $plan): void {
                    foreach ($placements as $placement) {
                        $issued += (int) $this->charge($placement, $plan);
                    }
                });

            return $issued;
        }, 3);
    }

    public function charge(InstitutionAcademicEnrollment $placement, ?ClassTuitionPlan $plan = null): bool
    {
        if ($placement->status !== 'active') {
            return false;
        }
        $plan ??= ClassTuitionPlan::where('academic_period_id', $placement->academic_period_id)
            ->where('academic_group_id', $placement->academic_group_id)->first();
        if (! $plan) {
            return false;
        }

        $student = User::query()->lockForUpdate()->findOrFail($placement->student_id);
        $period = $placement->academicPeriod;
        if ($period->charges()->where('student_id', $student->id)->exists()) {
            return false;
        }

        $this->ledger->issueCharge($student, $period, $plan->issuer, 'Tuition · '.$placement->group_name_snapshot,
            $plan->amount_ugx, $plan->due_on?->toDateString(), $plan->id);

        return true;
    }
}
