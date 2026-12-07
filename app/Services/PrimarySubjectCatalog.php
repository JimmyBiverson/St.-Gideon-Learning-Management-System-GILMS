<?php

namespace App\Services;

use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionMembership;
use App\Models\InstitutionTeachingAssignment;
use Illuminate\Support\Collection;
use Modules\Course\Models\Course;

final class PrimarySubjectCatalog
{
    public const STAGES = ['nursery' => 'Nursery', 'lower_primary' => 'Lower primary', 'upper_primary' => 'Upper primary'];

    private function assignments(InstitutionMembership $membership): \Illuminate\Database\Eloquent\Builder
    {
        return InstitutionTeachingAssignment::query()->where('institution_id', $membership->institution_id)
            ->where('is_active', true)->whereNotNull('lms_course_id')
            ->whereHas('academicPeriod', fn ($query) => $query->where('level', 'primary')
                ->whereDate('starts_on', '<=', today())->whereDate('ends_on', '>=', today()))
            ->whereHas('academicGroup', fn ($query) => $query->where('is_active', true))
            ->whereHas('lmsCourse', fn ($query) => $query->where('status', 'approved'));
    }

    public function placement(InstitutionMembership $membership): ?InstitutionAcademicEnrollment
    {
        return InstitutionAcademicEnrollment::query()->where('institution_id', $membership->institution_id)
            ->where('student_id', $membership->user_id)->where('status', 'active')
            ->whereHas('academicPeriod', fn ($query) => $query->where('level', 'primary')
                ->whereDate('starts_on', '<=', today())->whereDate('ends_on', '>=', today()))
            ->with('academicGroup.parent')->latest('academic_period_id')->first();
    }

    public function subjects(InstitutionMembership $membership, ?InstitutionAcademicEnrollment $placement): Collection
    {
        $query = $this->assignments($membership);
        if ($placement) {
            $query->where('academic_period_id', $placement->academic_period_id)->where('academic_group_id', $placement->academic_group_id);
        } elseif ($membership->primary_stage) {
            $stage = $membership->primary_stage;
            $query->whereHas('academicGroup', fn ($group) => $group->where(fn ($matches) => $matches
                ->where('primary_stage', $stage)->orWhere(fn ($inherited) => $inherited->whereNull('primary_stage')
                    ->whereHas('parent', fn ($parent) => $parent->where('primary_stage', $stage)))));
        } else {
            return collect();
        }

        return Course::query()->whereIn('id', $query->select('lms_course_id'))->orderBy('title')->get(['id', 'slug', 'title']);
    }

    public function restricted(InstitutionMembership $membership, int $courseId): bool
    {
        return $this->assignments($membership)->where('lms_course_id', $courseId)->exists();
    }
}
