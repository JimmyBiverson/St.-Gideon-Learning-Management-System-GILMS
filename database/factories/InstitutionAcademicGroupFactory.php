<?php

namespace Database\Factories;

use App\Models\InstitutionAcademicGroup;
use App\Models\Institution;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InstitutionAcademicGroup>
 */
class InstitutionAcademicGroupFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $institution = Institution::query()->first()
            ?? Institution::factory()->create(['academic_level' => 'secondary']);

        return [
            'institution_id' => $institution->id,
            'parent_id' => null,
            'name' => fake()->unique()->words(2, true),
            'group_type' => 'form',
            'level_snapshot' => $institution->academic_level ?? 'secondary',
            'is_active' => true,
        ];
    }
}
