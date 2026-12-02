<?php

namespace Database\Factories;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AcademicPeriod>
 */
class AcademicPeriodFactory extends Factory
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
            'name' => fake()->unique()->words(2, true),
            'level' => 'secondary',
            'starts_on' => now()->startOfYear()->toDateString(),
            'ends_on' => now()->endOfYear()->toDateString(),
            'grading_rules' => [],
        ];
    }
}
