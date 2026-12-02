<?php

namespace Database\Factories;

use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionMembership;
use App\Models\InstitutionTeachingAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InstitutionAcademicMarkSubmission>
 */
class InstitutionAcademicMarkSubmissionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $assignment = InstitutionTeachingAssignment::query()
            ->where('is_active', true)
            ->first()
            ?? InstitutionTeachingAssignment::factory()->create();
        $student = User::factory()->create(['role' => 'student']);
        InstitutionMembership::query()->firstOrCreate([
            'institution_id' => $assignment->institution_id,
            'user_id' => $student->id,
        ], [
            'status' => 'active',
            'is_default' => false,
        ]);
        InstitutionAcademicEnrollment::query()->firstOrCreate([
            'institution_id' => $assignment->institution_id,
            'academic_period_id' => $assignment->academic_period_id,
            'student_id' => $student->id,
        ], [
            'academic_group_id' => $assignment->academic_group_id,
            'status' => 'active',
            'period_name_snapshot' => $assignment->period_name_snapshot,
            'level_snapshot' => $assignment->level_snapshot,
            'group_name_snapshot' => $assignment->group_name_snapshot,
            'group_type_snapshot' => $assignment->academicGroup->group_type,
        ]);

        return [
            'institution_id' => $assignment->institution_id,
            'academic_period_id' => $assignment->academic_period_id,
            'academic_group_id' => $assignment->academic_group_id,
            'teaching_assignment_id' => $assignment->id,
            'student_id' => $student->id,
            'submitted_by' => $assignment->teacher_user_id,
            'reviewed_by' => null,
            'academic_report_id' => null,
            'period_name_snapshot' => $assignment->period_name_snapshot,
            'level_snapshot' => $assignment->level_snapshot,
            'group_name_snapshot' => $assignment->group_name_snapshot,
            'learning_area_snapshot' => $assignment->learning_area,
            'course_code_snapshot' => $assignment->course_code,
            'grading_rules_snapshot' => [],
            'score' => fake()->numberBetween(0, 100),
            'grade' => 'A',
            'comment' => null,
            'status' => 'draft',
            'review_note' => null,
        ];
    }
}
