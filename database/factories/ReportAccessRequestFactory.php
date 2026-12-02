<?php

namespace Database\Factories;

use App\Models\ReportAccessRequest;
use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReportAccessRequest>
 */
class ReportAccessRequestFactory extends Factory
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
            'reason' => fake()->sentence(),
            'status' => 'pending',
        ];
    }
}
