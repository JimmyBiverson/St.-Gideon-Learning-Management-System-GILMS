<?php

namespace App\Console\Commands;

use App\Models\AcademicPeriod;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Services\AcademicMarkSubmissionService;
use App\Services\InstitutionRoleAccess;
use App\Services\NotificationAudienceService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class RemindMarksEntry extends Command
{
    protected $signature = 'school:remind-marks';

    protected $description = 'Remind assigned teachers of incomplete marks within 24 hours of closing';

    public function handle(AcademicMarkSubmissionService $marks, InstitutionRoleAccess $access, NotificationAudienceService $notifications): int
    {
        $now = now();
        AcademicPeriod::where('marks_close_at', '>', $now)->where('marks_close_at', '<=', $now->copy()->addDay())
            ->where(fn ($query) => $query->whereNull('marks_open_at')->orWhere('marks_open_at', '<=', $now))
            ->whereHas('institution', fn ($query) => $query->where('status', 'active'))
            ->with('institution')->each(function (AcademicPeriod $period) use ($marks, $access, $notifications): void {
                $period->teachingAssignments()->where('institution_id', $period->institution_id)
                    ->where('is_active', true)->with('teacher')->each(function (InstitutionTeachingAssignment $assignment) use ($period, $marks, $access, $notifications): void {
                        $teacher = $assignment->teacher;
                        if (! $teacher || ! $teacher->status || ! $teacher->institutionMemberships()
                            ->where('institution_id', $period->institution_id)->where('status', 'active')->exists()
                            || ! $access->hasPermission($teacher, 'reports.submit', $period->institution)) {
                            return;
                        }

                        $key = 'marks-reminder:'.$assignment->id.':'.$period->marks_close_at->timestamp;
                        if (Cache::has($key) || ! $this->outstanding($assignment, $marks)
                            || ! Cache::add($key, true, $period->marks_close_at)) {
                            return;
                        }

                        $deadline = $period->marks_close_at->timezone(config('app.academic_timezone'))->format('d M H:i T');
                        $notifications->academicUpdate($teacher, 'Marks due within 24 hours',
                            $assignment->learning_area.' · '.$assignment->group_name_snapshot.' · '.$period->name.'. Submit outstanding marks by '.$deadline.'.',
                            route('school-academics.reports.index', ['task' => 'marks', 'sheet_assignment' => $assignment->id], false));
                    });
            });

        return self::SUCCESS;
    }

    private function outstanding(InstitutionTeachingAssignment $assignment, AcademicMarkSubmissionService $marks): bool
    {
        $papers = InstitutionPhysicalExam::where('institution_id', $assignment->institution_id)
            ->where('teaching_assignment_id', $assignment->id)->pluck('id');
        if ($papers->isEmpty()) {
            return false;
        }

        $complete = $assignment->markSubmissions()->where('institution_id', $assignment->institution_id)
            ->whereIn('physical_exam_id', $papers)->whereIn('status', ['submitted', 'approved'])
            ->select('student_id')->groupBy('student_id')->havingRaw('COUNT(DISTINCT physical_exam_id) = ?', [$papers->count()]);

        return $marks->eligibleLearners($assignment)->whereNotIn('users.id', $complete)->exists();
    }
}
