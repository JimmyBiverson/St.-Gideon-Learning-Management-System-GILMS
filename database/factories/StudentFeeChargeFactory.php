<?php

namespace Database\Factories;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\User;
use App\Models\StudentFeeCharge;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudentFeeCharge>
 */
class StudentFeeChargeFactory extends Factory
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
            'description' => fake()->words(2, true),
            'amount_ugx' => fake()->numberBetween(10000, 1000000),
            'period_name_snapshot' => 'Term 1',
            'level_snapshot' => 'secondary',
        ];
    }
}
