<?php

namespace Database\Factories;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\User;
use App\Models\StudentFeePayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudentFeePayment>
 */
class StudentFeePaymentFactory extends Factory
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
            'academic_period_id' => AcademicPeriod::factory(),
            'student_id' => User::factory(),
            'reference' => fake()->unique()->bothify('PAY-########'),
            'method' => 'mobile_money',
            'status' => 'pending',
            'amount_ugx' => fake()->numberBetween(10000, 1000000),
        ];
    }
}
