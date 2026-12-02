<?php

namespace Database\Factories;

use App\Models\AcademicReport;
use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AcademicReport>
 */
class AcademicReportFactory extends Factory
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
            'period_name_snapshot' => 'Term 1',
            'level_snapshot' => 'secondary',
            'grading_rules_snapshot' => [],
            'results' => [],
            'status' => 'draft',
        ];
    }
}
