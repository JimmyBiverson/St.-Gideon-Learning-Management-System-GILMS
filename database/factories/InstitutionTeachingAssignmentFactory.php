<?php

namespace Database\Factories;

use App\Models\InstitutionTeachingAssignment;
use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRole;
use App\Models\InstitutionRoleAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InstitutionTeachingAssignment>
 */
class InstitutionTeachingAssignmentFactory extends Factory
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
                'group_type' => $level === 'primary' ? 'class' : ($level === 'tertiary' ? 'cohort' : 'form'),
                'level_snapshot' => $period->level,
            ]);
        $teacher = User::factory()->create(['role' => 'instructor']);
        InstitutionMembership::query()->firstOrCreate([
            'institution_id' => $institution->id,
            'user_id' => $teacher->id,
        ], [
            'status' => 'active',
            'is_default' => false,
        ]);
        $role = InstitutionRole::query()->firstOrCreate(
            ['institution_id' => $institution->id, 'key' => 'factory_teacher'],
            [
                'name' => 'Factory Teacher',
                'category' => 'Teaching',
                'description' => 'Factory role for teaching assignments.',
                'permissions' => ['reports.submit'],
                'available_levels' => null,
                'is_system' => false,
            ],
        );
        InstitutionRoleAssignment::query()->firstOrCreate(
            ['institution_id' => $institution->id, 'user_id' => $teacher->id, 'role_id' => $role->id],
            ['is_active' => true],
        );
        $learningArea = fake()->unique()->word();

        return [
            'institution_id' => $institution->id,
            'academic_period_id' => $period->id,
            'academic_group_id' => $group->id,
            'teacher_user_id' => $teacher->id,
            'assigned_by' => null,
            'learning_area' => $learningArea,
            'course_code' => null,
            'active_area_key' => mb_strtolower($learningArea),
            'period_name_snapshot' => $period->name,
            'level_snapshot' => $period->level,
            'group_name_snapshot' => $group->name,
            'is_active' => true,
        ];
    }
}
