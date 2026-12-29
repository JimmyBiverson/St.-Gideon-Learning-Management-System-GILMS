<?php

namespace App\Http\Controllers;

use App\Http\Requests\WeightedAcademicPolicyRequest;
use App\Models\AcademicPeriod;
use App\Models\InstitutionAcademicMarkSubmission;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionTeachingAssignment;
use App\Services\AcademicMarkSubmissionService;
use App\Services\InstitutionRoleAccess;
use App\Services\NotificationAudienceService;
use App\Services\WeightedAcademicResults;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class WeightedAcademicController extends Controller
{
    public function savePolicy(WeightedAcademicPolicyRequest $request, AcademicPeriod $period, InstitutionRoleAccess $access, WeightedAcademicResults $engine): RedirectResponse
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        abort_unless($institution && $period->institution_id === $institution->id, 404);
        $policy = $request->validated();
        $policy['compulsory_codes'] = array_map('strtoupper', $policy['compulsory_codes']);
        DB::transaction(function () use ($request, $period, $policy, $engine): void {
            $locked = AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            if (InstitutionAcademicMarkSubmission::where('institution_id', $locked->institution_id)
                ->where('academic_period_id', $locked->id)->exists()) {
                throw ValidationException::withMessages(['assessments' => 'This period already has marks. Apply a grading change to a new period to preserve recorded results.']);
            }
            $schoolBands = $locked->institution->academic_defaults[$locked->level]['grades'] ?? null;
            $policy = $engine->validate($schoolBands ? [...$policy, 'grades' => $schoolBands] : $policy);
            $papers = InstitutionPhysicalExam::query()->whereHas('teachingAssignment', fn ($assignment) =>
                $assignment->where('academic_period_id', $locked->id))->whereNotNull('assessment_code');
            $assessmentCodes = array_column($policy['assessments'], 'code');
            $scheduled = (clone $papers)->whereNotIn('assessment_code', $assessmentCodes)->pluck('assessment_code')->unique();
            if ($scheduled->isNotEmpty()) {
                throw ValidationException::withMessages(['assessments' => 'Delete unused scheduled papers for '.$scheduled->implode(', ').' in Physical exams before removing or renaming their assessment options.']);
            }
            foreach ($policy['assessments'] as $assessment) {
                (clone $papers)->where('assessment_code', $assessment['code'])->update(['maximum_score' => $assessment['maximum']]);
            }
            $locked->update(['grading_rules' => [...($locked->grading_rules ?? []), 'weighted' => $policy]]);
            InstitutionAuditLog::create(['institution_id' => $period->institution_id, 'actor_user_id' => $request->user()->id,
                'action' => 'assessment_policy.saved', 'details' => ['period_id' => $period->id], 'created_at' => now()]);
        });

        return back()->with('success', 'Weighted grading policy saved.');
    }

    public function saveSheet(Request $request, InstitutionTeachingAssignment $assignment, InstitutionRoleAccess $access, AcademicMarkSubmissionService $marks): RedirectResponse
    {
        $actor = $request->user();
        $institution = $access->currentMembership($actor, $request)?->institution;
        abort_unless($institution && $assignment->is_active && $assignment->institution_id === $institution->id
            && $assignment->teacher_user_id === $actor->id, 404);
        $data = $request->validate([
            'submit_sheet' => ['required', 'boolean'],
            'rows' => ['required', 'array', 'min:1', 'max:1500'],
            'rows.*.student_id' => ['required', 'integer'],
            'rows.*.code' => ['required', 'alpha_dash:ascii', 'max:20'],
            'rows.*.state' => ['required', Rule::in(['pending', 'absent', 'exempted', 'completed'])],
            'rows.*.score' => ['nullable', 'numeric', 'decimal:0,2', 'between:0,999999.99'],
        ]);
        DB::transaction(function () use ($actor, $assignment, $institution, $marks, $data): void {
            $period = AcademicPeriod::query()->lockForUpdate()->findOrFail($assignment->academic_period_id);
            $period->requireMarksEntry();
            $settings = collect($period->grading_rules['weighted']['assessments'] ?? [])->keyBy('code');
            if ($settings->isEmpty()) {
                throw ValidationException::withMessages(['rows' => 'This period has no weighted assessment policy.']);
            }
            $seen = [];
            $drafts = [];
            foreach (collect($data['rows'])->sortBy(['student_id', 'code']) as $index => $row) {
                $key = $row['student_id'].':'.$row['code'];
                $paper = $settings->get($row['code']);
                if (! $paper || isset($seen[$key]) || ($row['state'] === 'completed'
                    ? (! isset($row['score']) || $row['score'] > $paper['maximum'])
                    : isset($row['score']))) {
                    throw ValidationException::withMessages(['rows' => 'Each learner and assessment must be unique, with a score within its maximum only when completed. Check row '.($index + 1).'.']);
                }
                $seen[$key] = true;
                $exam = InstitutionPhysicalExam::firstOrCreate([
                    'teaching_assignment_id' => $assignment->id, 'assessment_code' => $paper['code'],
                ], ['institution_id' => $institution->id, 'created_by' => $actor->id, 'title' => $paper['code'], 'maximum_score' => $paper['maximum']]);
                $drafts[] = $marks->saveDraft($actor, $assignment->id, (int) $row['student_id'],
                    ['score' => $row['score'] ?? null, 'assessment_state' => $row['state']], $exam->id);
            }
            if ($data['submit_sheet']) {
                foreach ($drafts as $draft) {
                    $marks->submit($draft->id, $actor);
                }
            }
        });

        if ($data['submit_sheet']) {
            $reviewers = app(NotificationAudienceService::class)->academicReviewRequested($institution->id, $actor, assignmentId: $assignment->id);

            return back()->with('success', $reviewers > 0 ? 'Marks submitted and reviewers notified.'
                : 'Marks submitted. No other active staff member has permission to review them.');
        }

        return back()->with('success', 'Assessment drafts saved.');
    }

    public function remindReviewers(
        Request $request,
        InstitutionTeachingAssignment $assignment,
        InstitutionRoleAccess $access,
        NotificationAudienceService $notifications,
    ): RedirectResponse {
        $actor = $request->user();
        $institution = $access->currentMembership($actor, $request)?->institution;
        abort_unless($institution && $assignment->institution_id === $institution->id && $assignment->teacher_user_id === $actor->id, 404);

        $pending = InstitutionAcademicMarkSubmission::query()
            ->where('teaching_assignment_id', $assignment->id)->where('institution_id', $institution->id)
            ->where('submitted_by', $actor->id)->where('status', 'submitted')->exists();
        if (! $pending) {
            return back()->withErrors(['review_reminder' => 'There are no submitted marks awaiting review for this subject.']);
        }

        $reviewers = $notifications->academicReviewRequested($institution->id, $actor, assignmentId: $assignment->id);

        return $reviewers > 0 ? back()->with('success', 'Review reminder sent.')
            : back()->withErrors(['review_reminder' => 'No other active staff member has permission to review these marks.']);
    }
}
