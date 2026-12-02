<?php

namespace Database\Factories;

use App\Models\FeePaymentAllocation;
use App\Models\Institution;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FeePaymentAllocation>
 */
class FeePaymentAllocationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'institution_id' => Institution::query()->value('id') ?? Institution::factory(),
            'student_fee_payment_id' => StudentFeePayment::factory(),
            'student_fee_charge_id' => StudentFeeCharge::factory(),
            'amount_ugx' => 10000,
        ];
    }
}
