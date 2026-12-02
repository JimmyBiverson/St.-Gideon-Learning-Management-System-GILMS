<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionOnlineExamMapping;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Modules\Exam\Models\Exam;

class InstitutionOnlineExamMappingService
{
    public function __construct(private InstitutionRoleAccess $institutionAccess) {}

    public function create(
        Institution $institution,
        User $actor,
        int $periodId,
        int $groupId,
        int $examId,
        string $learningArea,
    ): InstitutionOnlineExamMapping {
        abort_unless(
            $this->institutionAccess->hasPermission($actor, 'institution.academics.manage', $institution, request()),
            403,
        );

        return DB::transaction(function () use ($institution, $actor, $periodId, $groupId, $examId, $learningArea): InstitutionOnlineExamMapping {
            $period = AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->lockForUpdate()
                ->findOrFail($periodId);
            $group = InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)
                ->where('is_active', true)
                ->lockForUpdate()
                ->findOrFail($groupId);

            if ($group->level_snapshot !== $period->level) {
                throw ValidationException::withMessages([
                    'academic_group_id' => 'The academic group and period use different institution levels.',
                ]);
            }

            if ($group->children()->where('institution_id', $institution->id)->where('is_active', true)->exists()) {
                throw ValidationException::withMessages([
                    'academic_group_id' => 'Map online exams to a class, stream, programme, or cohort leaf group.',
                ]);
            }

            $exam = Exam::query()->published()->findOrFail($examId);
            $area = trim($learningArea);
            if ($area === '') {
                throw ValidationException::withMessages([
                    'learning_area' => 'Enter the subject, learning area, or course unit for this exam.',
                ]);
            }

            $mapping = InstitutionOnlineExamMapping::query()
                ->where('institution_id', $institution->id)
                ->where('academic_period_id', $period->id)
                ->where('academic_group_id', $group->id)
                ->where('exam_id', $exam->id)
                ->lockForUpdate()
                ->first();

            if ($mapping?->is_active) {
                throw ValidationException::withMessages([
                    'exam_id' => 'This online exam is already mapped to the selected group and period.',
                ]);
            }

            $attributes = [
                'exam_title_snapshot' => $exam->title,
                'learning_area_snapshot' => $area,
                'total_marks_snapshot' => $exam->total_marks,
                'is_active' => true,
                'created_by' => $actor->id,
            ];

            if ($mapping) {
                $mapping->update($attributes);
            } else {
                $mapping = InstitutionOnlineExamMapping::query()->create([
                    'institution_id' => $institution->id,
                    'academic_period_id' => $period->id,
                    'academic_group_id' => $group->id,
                    'exam_id' => $exam->id,
                    ...$attributes,
                ]);
            }

            $this->audit($institution, $actor, 'online_exam_mapping.created', [
                'mapping_id' => $mapping->id,
                'period_id' => $period->id,
                'group_id' => $group->id,
                'exam_id' => $exam->id,
                'learning_area' => $area,
            ]);

            return $mapping->refresh();
        });
    }

    public function deactivate(Institution $institution, User $actor, int $mappingId): void
    {
        abort_unless(
            $this->institutionAccess->hasPermission($actor, 'institution.academics.manage', $institution, request()),
            403,
        );

        DB::transaction(function () use ($institution, $actor, $mappingId): void {
            $mapping = InstitutionOnlineExamMapping::query()
                ->where('institution_id', $institution->id)
                ->lockForUpdate()
                ->findOrFail($mappingId);

            if (! $mapping->is_active) {
                return;
            }

            $mapping->update(['is_active' => false]);
            $this->audit($institution, $actor, 'online_exam_mapping.deactivated', [
                'mapping_id' => $mapping->id,
                'period_id' => $mapping->academic_period_id,
                'group_id' => $mapping->academic_group_id,
                'exam_id' => $mapping->exam_id,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $details
     */
    private function audit(Institution $institution, User $actor, string $action, array $details): void
    {
        InstitutionAuditLog::query()->create([
            'institution_id' => $institution->id,
            'actor_user_id' => $actor->id,
            'action' => $action,
            'details' => $details,
            'created_at' => now(),
        ]);
    }
}
