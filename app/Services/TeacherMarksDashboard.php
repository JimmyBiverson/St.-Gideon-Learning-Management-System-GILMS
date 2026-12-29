<?php

namespace App\Services;

use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Models\User;
use Illuminate\Http\Request;

class TeacherMarksDashboard
{
    public function __construct(
        private InstitutionRoleAccess $access,
        private AcademicMarkSubmissionService $marks,
    ) {}

    public function summary(User $teacher, Request $request): ?array
    {
        $school = $this->access->currentMembership($teacher, $request)?->institution;
        $permissions = $school ? $this->access->permissionsFor($teacher, $school, $request) : [];
        if (! in_array('reports.submit', $permissions, true) || ! in_array('reports.view', $permissions, true)) {
            return null;
        }

        $today = today(config('app.academic_timezone', 'Africa/Kampala'))->toDateString();
        $assignments = InstitutionTeachingAssignment::where('institution_id', $school->id)
            ->where('teacher_user_id', $teacher->id)->where('is_active', true)
            ->whereHas('academicPeriod', fn ($query) => $query->where('institution_id', $school->id)
                ->where('starts_on', '<=', $today)
                ->where(fn ($dates) => $dates->where('ends_on', '>=', $today)->orWhere('marks_close_at', '>', now())))
            ->with(['academicPeriod', 'lmsCourse:id,title', 'markSubmissions' => fn ($query) => $query
                ->where('institution_id', $school->id)->where('submitted_by', $teacher->id)])
            ->orderBy('group_name_snapshot')->orderBy('learning_area')->get();

        $exams = InstitutionPhysicalExam::where('institution_id', $school->id)
            ->whereIn('teaching_assignment_id', $assignments->modelKeys())->orderBy('id')->get()->groupBy('teaching_assignment_id');
        $sheets = [];
        $rosters = [];
        foreach ($assignments as $assignment) {
            $period = $assignment->academicPeriod;
            $key = "{$period->id}:{$assignment->academic_group_id}:{$assignment->lms_course_id}";
            $students = $rosters[$key] ??= $this->marks->eligibleLearners($assignment)->pluck('users.id');
            if ($students->isEmpty()) {
                continue;
            }

            $papers = $exams->get($assignment->id, collect());
            $assessments = $period->grading_rules['weighted']['assessments'] ?? [];
            $columns = $assessments
                ? collect($assessments)->map(fn ($item) => [$item['code'], $papers->firstWhere('assessment_code', $item['code'])?->id])
                : $papers->map(fn ($exam) => [$exam->title, $exam->id]);
            if ($columns->isEmpty()) {
                $columns = collect([['Set up exam', null]]);
            }

            $byPaper = $assignment->markSubmissions->whereIn('student_id', $students)->groupBy('physical_exam_id');
            foreach ($columns as [$label, $examId]) {
                $rows = $examId ? $byPaper->get($examId, collect()) : collect();
                $returned = $rows->where('status', 'rejected')->sortByDesc('reviewed_at');
                $pending = $rows->where('status', 'submitted');
                $entered = $rows->whereIn('status', ['draft', 'approved', 'submitted', 'rejected'])->count();
                $missing = $students->count() - $entered;
                $drafts = $rows->where('status', 'draft')->count();
                if (! $missing && ! $drafts && $returned->isEmpty() && $pending->isEmpty()) {
                    continue;
                }

                $sheets[] = [
                    'assignment' => $assignment->id,
                    'group' => $assignment->group_name_snapshot,
                    'subject' => $assignment->lmsCourse?->title ?? $assignment->learning_area,
                    'period' => $period->name,
                    'assessment' => $label,
                    'total' => $students->count(),
                    'entered' => $entered,
                    'drafts' => $drafts,
                    'returned' => $returned->count(),
                    'note' => $returned->pluck('review_note')->filter()->first(),
                    'pending' => $pending->count(),
                    'submitted' => $pending->max('submitted_at')?->toDateString(),
                    'url' => route('school-academics.reports.index', [
                        'task' => 'marks', 'sheet_assignment' => $assignment->id, 'sheet_exam' => $examId,
                        'assessment' => $assessments ? $label : null,
                    ], false),
                ];
            }
        }

        return ['periods' => $assignments->pluck('academicPeriod.name')->unique()->values(), 'sheets' => $sheets];
    }
}
