<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\InstitutionAcademicEnrollment;
use App\Models\InstitutionMembership;
use App\Models\InstitutionTeachingAssignment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Modules\Course\Models\Course;
use Modules\Course\Services\CourseEnrollmentService;

final class AcademicSubjectCatalog
{
    public const STAGES = ['nursery' => 'Nursery', 'lower_primary' => 'Lower primary', 'upper_primary' => 'Upper primary'];

    public function calendar(InstitutionMembership $membership): Builder
    {
        return AcademicPeriod::query()->where('institution_id', $membership->institution_id)
            ->where('level', $membership->institution->academic_level);
    }

    public function activePeriod(InstitutionMembership $membership): ?AcademicPeriod
    {
        $today = $this->today();

        return $this->calendar($membership)->whereDate('starts_on', '<=', $today)->whereDate('ends_on', '>=', $today)
            ->latest('starts_on')->latest('id')->first();
    }

    private function today(): string
    {
        return today(config('app.academic_timezone', 'Africa/Kampala'))->toDateString();
    }

    private function placement(InstitutionMembership $membership, AcademicPeriod $period): ?InstitutionAcademicEnrollment
    {
        return $period->enrollments()->where('institution_id', $membership->institution_id)
            ->where('student_id', $membership->user_id)->first();
    }

    private function offerings(InstitutionMembership $membership, AcademicPeriod $period, ?InstitutionAcademicEnrollment $placement): Builder
    {
        $query = $period->teachingAssignments()->getQuery()->where('institution_id', $membership->institution_id)
            ->where('is_active', true)->whereNotNull('lms_course_id')
            ->whereHas('academicGroup', fn ($group) => $group->where('is_active', true))
            ->whereHas('lmsCourse', fn ($course) => $course->where('status', 'approved'));
        if ($placement) {
            $query->where('academic_group_id', $placement->academic_group_id);
            if ($placement->status !== 'active') {
                $query->whereRaw('1 = 0');
            }
        } elseif ($period->level === 'primary' && $membership->primary_stage) {
            $stage = $membership->primary_stage;
            $query->whereHas('academicGroup', fn ($group) => $group->where(fn ($matches) => $matches
                ->where('primary_stage', $stage)->orWhere(fn ($inherited) => $inherited->whereNull('primary_stage')
                    ->whereHas('parent', fn ($parent) => $parent->where('primary_stage', $stage)))));
        } elseif ($period->level === 'primary') {
            $query->whereRaw('1 = 0');
        }

        return $query;
    }

    public function dashboard(InstitutionMembership $membership): array
    {
        $period = $this->activePeriod($membership);
        $placement = $period ? $this->placement($membership, $period) : null;
        $next = $period ? null : $this->calendar($membership)->whereDate('starts_on', '>', $this->today())->oldest('starts_on')->first();
        $registered = $placement?->subjects()->pluck('courses.id') ?? collect();
        $access = $membership->user->enrollments()->active()->pluck('course_id');
        $offerings = $period ? $this->offerings($membership, $period, $placement)
            ->with(['lmsCourse:id,title,slug,pricing_type', 'academicGroup:id,name,parent_id', 'academicGroup.parent:id,name'])->get() : collect();

        return [
            'stages' => $membership->institution->academic_level === 'primary' ? self::STAGES : [],
            'stage' => $membership->primary_stage, 'class_name' => $placement?->group_name_snapshot,
            'period' => $period ? ['id' => $period->id, 'name' => $period->name, 'ends_on' => $period->ends_on->format('j M Y')] : null,
            'next_period' => $next ? ['name' => $next->name, 'starts_on' => $next->starts_on->format('j M Y')] : null,
            'subjects' => $offerings->map(fn ($item) => [
                'id' => $item->lms_course_id, 'title' => $item->lmsCourse->title, 'slug' => $item->lmsCourse->slug,
                'group_id' => $item->academic_group_id,
                'group' => collect([$item->academicGroup->parent?->name, $item->academicGroup->name])->filter()->implode(' / '),
                'registered' => $registered->contains($item->lms_course_id) && $access->contains($item->lms_course_id),
                'needs_purchase' => $item->lmsCourse->pricing_type === 'paid' && ! $access->contains($item->lms_course_id),
            ])->sortBy('title')->values(),
        ];
    }

    public function isSchoolSubject(int $courseId): bool
    {
        return InstitutionTeachingAssignment::query()->where('lms_course_id', $courseId)->exists();
    }

    public function availableOffering(?InstitutionMembership $membership, int $courseId, ?int $expectedPeriod = null): InstitutionTeachingAssignment
    {
        $period = $membership ? $this->activePeriod($membership) : null;
        if (! $period || ($expectedPeriod && $expectedPeriod !== $period->id)) {
            throw ValidationException::withMessages(['course_id' => 'School subject enrollment is closed for this period. Check Subjects for the current or next term.']);
        }

        return $this->findOffering($membership, $period, $courseId)
            ?? throw ValidationException::withMessages(['course_id' => 'This subject is not available for your school, class and current period. Check Subjects for your options.']);
    }

    public function isOfferedNow(InstitutionMembership $membership, int $courseId): bool
    {
        $period = $this->activePeriod($membership);

        return $period && $this->findOffering($membership, $period, $courseId);
    }

    private function findOffering(InstitutionMembership $membership, AcademicPeriod $period, int $courseId): ?InstitutionTeachingAssignment
    {
        return $this->offerings($membership, $period, $this->placement($membership, $period))->where('lms_course_id', $courseId)->first();
    }

    public function enroll(InstitutionMembership $membership, int $courseId, ?int $expectedPeriod, CourseEnrollmentService $courses): void
    {
        DB::transaction(function () use ($membership, $courseId, $expectedPeriod, $courses): void {
            InstitutionMembership::query()->whereKey($membership->id)->where('status', 'active')->lockForUpdate()->firstOrFail();
            $membership->refresh();
            $initial = $this->availableOffering($membership, $courseId, $expectedPeriod);
            $period = AcademicPeriod::query()->lockForUpdate()->findOrFail($initial->academic_period_id);
            $offering = $this->availableOffering($membership, $courseId, $period->id);
            $group = $offering->academicGroup;
            $user = $membership->user;
            if (! $user->enrollments()->ofCourse($courseId)->active()->exists()) {
                if ($offering->lmsCourse->pricing_type === 'paid') {
                    throw ValidationException::withMessages(['course_id' => 'Complete the subject payment before enrolling for this term.']);
                }
                $courses->createCourseEnroll(['user_id' => $user->id, 'course_id' => $courseId, 'enrollment_type' => 'free']);
            }

            $previous = $user->academicEnrollments()->where('institution_id', $membership->institution_id)
                ->where('status', 'active')->where('level_snapshot', $period->level)
                ->whereHas('academicPeriod', fn ($query) => $query->where('starts_on', '<', $period->starts_on))
                ->latest('academic_period_id')->first();
            $placement = $period->enrollments()->firstOrCreate([
                'institution_id' => $membership->institution_id, 'student_id' => $user->id,
            ], [
                'academic_group_id' => $group->id, 'enrolled_by' => $user->id, 'status' => 'active',
                'period_name_snapshot' => $period->name, 'level_snapshot' => $period->level,
                'group_name_snapshot' => $group->name, 'group_type_snapshot' => $group->group_type,
                'admission_number' => $previous?->admission_number, 'sex' => $previous?->sex,
            ]);
            $placement->subjects()->syncWithoutDetaching([$courseId]);
        }, 3);
    }
}
