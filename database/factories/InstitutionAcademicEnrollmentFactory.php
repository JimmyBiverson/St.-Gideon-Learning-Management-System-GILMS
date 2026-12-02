<?php

namespace Database\Factories;

use App\Models\InstitutionAcademicEnrollment;
use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionMembership;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InstitutionAcademicEnrollment>
 */
class InstitutionAcademicEnrollmentFactory extends Factory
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
        $level = $institution->academic_level ?? 'secondary';
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->first()
            ?? AcademicPeriod::factory()->create([
                'institution_id' => $institution->id,
                'level' => $level,
            ]);
        $group = InstitutionAcademicGroup::query()
            ->where('institution_id', $institution->id)
            ->where('level_snapshot', $period->level)
            ->whereDoesntHave('children')
            ->first()
            ?? InstitutionAcademicGroup::factory()->create([
                'institution_id' => $institution->id,
                'group_type' => $level === 'primary' ? 'class' : ($level === 'tertiary' ? 'department' : 'form'),
                'level_snapshot' => $period->level,
            ]);
        $student = User::factory()->create(['role' => 'student']);
        InstitutionMembership::query()->firstOrCreate([
            'institution_id' => $institution->id,
            'user_id' => $student->id,
        ], [
            'status' => 'active',
            'is_default' => false,
        ]);

        return [
            'institution_id' => $institution->id,
            'academic_period_id' => $period->id,
            'academic_group_id' => $group->id,
            'student_id' => $student->id,
            'enrolled_by' => null,
            'status' => 'active',
            'period_name_snapshot' => $period->name,
            'level_snapshot' => $period->level,
            'group_name_snapshot' => $group->name,
            'group_type_snapshot' => $group->group_type,
        ];
    }
}
