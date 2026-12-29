<?php

namespace App\Services;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\ReportAccessRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcademicReportAccessService
{
    public function __construct(
        private SchoolFeeLedgerService $ledger,
        private InstitutionRoleAccess $institutionAccess,
    ) {}

    public function createReport(
        User $student,
        AcademicPeriod $period,
        User $submittedBy,
        array $results,
        ?string $summary,
    ): AcademicReport {
        abort_unless($student->institutionMemberships()
            ->where('institution_id', $period->institution_id)
            ->where('status', 'active')
            ->exists(), 404);

        return AcademicReport::query()->create([
            'institution_id' => $period->institution_id,
            'academic_period_id' => $period->id,
            'student_id' => $student->id,
            'submitted_by' => $submittedBy->id,
            'period_name_snapshot' => $period->name,
            'level_snapshot' => $period->level,
            'grading_rules_snapshot' => $period->grading_rules ?? [],
            'results' => $results,
            'summary' => $summary,
            'status' => 'draft',
        ]);
    }

    public function submit(int $reportId, User $actor): AcademicReport
    {
        return $this->transition($reportId, $actor, 'draft', 'submitted', [
            'submitted_by' => $actor->id,
            'submitted_at' => now(),
        ]);
    }

    public function approve(int $reportId, User $actor): AcademicReport
    {
        $report = AcademicReport::where('institution_id', $this->institutionIdFor($actor))->findOrFail($reportId);

        return $this->transition($reportId, $actor, isset($report->grading_rules_snapshot['weighted']) ? 'reviewed' : 'submitted', 'approved', [
            'approved_by' => $actor->id,
            'approved_at' => now(),
        ]);
    }

    public function reviewReport(int $reportId, User $actor): AcademicReport
    {
        return $this->transition($reportId, $actor, 'submitted', 'reviewed', [
            'reviewed_by' => $actor->id, 'reviewed_at' => now(),
        ]);
    }

    public function publish(int $reportId, User $actor): AcademicReport
    {
        return $this->transition($reportId, $actor, 'approved', 'published', [
            'published_by' => $actor->id,
            'published_at' => now(),
        ]);
    }

    /** @return Collection<int, AcademicReport> */
    public function publishedReportsFor(User $student): Collection
    {
        return AcademicReport::query()
            ->where('institution_id', $this->institutionIdFor($student))
            ->where('student_id', $student->id)
            ->where('status', 'published')
            ->with('academicPeriod:id,name,level')
            ->latest('published_at')
            ->get([
                'id',
                'academic_period_id',
                'student_id',
                'period_name_snapshot',
                'level_snapshot',
                'summary',
                'published_at',
            ]);
    }

    /** @return array{balance_ugx: int, pending_ugx: int, charged_ugx: int, paid_ugx: int, paid_percentage: int, report_balance_limit_ugx: int|null, clearance_percentage: int, online_exam_allowance: int, financially_cleared: bool, digital_accessible: bool, physical_results_locked: bool, accessible: bool, exception_expires_at: string|null} */
    public function accessDecision(User $student, int $periodId): array
    {
        $institutionId = $this->institutionIdFor($student);
        $statement = $this->ledger->statement($student, $periodId);
        $balance = $statement['totals']['balance_ugx'];
        $charged = $statement['totals']['charged_ugx'];
        $paid = $statement['totals']['paid_ugx'];
        $period = AcademicPeriod::query()
            ->where('institution_id', $institutionId)
            ->findOrFail($periodId);
        $individual = DB::table('individual_result_policies')
            ->where('academic_period_id', $periodId)->where('student_id', $student->id)->first();
        $clearancePercentage = (int) ($individual->target ?? $period->fee_clearance_percentage);
        $individualHold = (bool) ($individual->held ?? false);
        $paidPercentage = $charged > 0 ? (int) floor(($paid * 100) / $charged) : 100;
        $balanceLimit = $individual ? null : $period->report_balance_limit_ugx;
        $financiallyCleared = $balanceLimit !== null
            ? $balance <= $balanceLimit
            : $charged === 0 || ($paid * 100) >= ($charged * $clearancePercentage);
        $eligibleGrants = ReportAccessRequest::query()
            ->where('institution_id', $institutionId)
            ->where('student_id', $student->id)
            ->where('academic_period_id', $periodId)
            ->where('status', 'approved')
            ->where('expires_at', '>', now())
            ->where(fn ($query) => $query->whereNull('balance_ceiling_ugx')->orWhere('balance_ceiling_ugx', '>=', $balance))
            ->latest('decided_at')->get();
        $individualRelease = $eligibleGrants->firstWhere('balance_ceiling_ugx', '!==', null);
        $activeException = $individualRelease ?? $eligibleGrants->first();
        $physicalLocked = $period->physical_results_locked && ! $individualRelease;

        $digitalAccessible = ! $individualHold && ($financiallyCleared || $activeException !== null);

        return [
            'balance_ugx' => $balance,
            'pending_ugx' => $statement['totals']['pending_ugx'],
            'charged_ugx' => $charged,
            'paid_ugx' => $paid,
            'report_balance_limit_ugx' => $balanceLimit,
            'paid_percentage' => $paidPercentage,
            'clearance_percentage' => $clearancePercentage,
            'online_exam_allowance' => $individualHold ? 0 : $period->online_exam_allowance,
            'individual_hold' => $individualHold,
            'financially_cleared' => $financiallyCleared,
            'digital_accessible' => $digitalAccessible,
            'physical_results_locked' => $physicalLocked,
            'accessible' => $digitalAccessible && ! $physicalLocked,
            'exception_expires_at' => $activeException?->expires_at?->toIso8601String(),
        ];
    }

    public function grantTemporaryAccess(
        User $student,
        int $periodId,
        User $grantor,
        string $reason,
        string $expiresAt,
        ?int $balanceCeiling = null,
    ): ReportAccessRequest {
        return DB::transaction(function () use ($student, $periodId, $grantor, $reason, $expiresAt, $balanceCeiling): ReportAccessRequest {
            $institutionId = $this->institutionIdFor($grantor);
            $institution = Institution::query()->findOrFail($institutionId);
            abort_unless(
                $this->institutionAccess->hasPermission($grantor, 'reports.access.override', $institution, request()),
                403,
            );
            User::query()->lockForUpdate()->findOrFail($student->id);
            $period = AcademicPeriod::query()
                ->where('institution_id', $institutionId)
                ->findOrFail($periodId);

            abort_unless($student->institutionMemberships()
                ->where('institution_id', $institutionId)
                ->where('status', 'active')
                ->exists(), 404);

            if (! AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->where('status', 'published')
                ->exists()) {
                abort(404);
            }

            if (now()->greaterThanOrEqualTo($expiresAt)) {
                throw ValidationException::withMessages([
                    'expires_at' => 'Temporary access must expire in the future.',
                ]);
            }

            if ($balanceCeiling !== null) {
                ReportAccessRequest::query()
                    ->where('institution_id', $institutionId)
                    ->where('student_id', $student->id)
                    ->where('academic_period_id', $period->id)
                    ->where('status', 'approved')
                    ->whereNotNull('balance_ceiling_ugx')
                    ->where('expires_at', '>', now())
                    ->update(['expires_at' => now()]);
            }

            $grant = ReportAccessRequest::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'decided_by' => $grantor->id,
                'reason' => $reason,
                'decision_reason' => $reason,
                'status' => 'approved',
                'expires_at' => $expiresAt,
                'balance_ceiling_ugx' => $balanceCeiling,
                'decided_at' => now(),
            ]);
            $this->notifyDecision($grant);

            return $grant;
        });
    }

    public function requestTemporaryAccess(User $student, int $periodId, string $reason): ReportAccessRequest
    {
        return DB::transaction(function () use ($student, $periodId, $reason): ReportAccessRequest {
            $institutionId = $this->institutionIdFor($student);
            User::query()->lockForUpdate()->findOrFail($student->id);
            $period = AcademicPeriod::query()
                ->where('institution_id', $institutionId)
                ->findOrFail($periodId);

            if (! AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->where('status', 'published')
                ->exists()) {
                abort(404);
            }

            $decision = $this->accessDecision($student, $period->id);
            if ($decision['balance_ugx'] === 0) {
                throw ValidationException::withMessages([
                    'reason' => 'Your published report is already available.',
                ]);
            }

            if ($decision['accessible']) {
                throw ValidationException::withMessages([
                    'reason' => 'Temporary access has already been granted for this period.',
                ]);
            }

            $existingRequest = ReportAccessRequest::query()
                ->where('institution_id', $institutionId)
                ->where('student_id', $student->id)
                ->where('academic_period_id', $period->id)
                ->where('status', 'pending')
                ->latest('id')
                ->first();

            if ($existingRequest) {
                return $existingRequest;
            }

            return ReportAccessRequest::query()->create([
                'institution_id' => $institutionId,
                'academic_period_id' => $period->id,
                'student_id' => $student->id,
                'reason' => $reason,
                'status' => 'pending',
            ]);
        });
    }

    public function decideAccessRequest(
        int $requestId,
        User $decisionMaker,
        bool $approve,
        ?string $decisionReason,
        ?string $expiresAt,
    ): ReportAccessRequest {
        return DB::transaction(function () use ($requestId, $decisionMaker, $approve, $decisionReason, $expiresAt): ReportAccessRequest {
            $institutionId = $this->institutionIdFor($decisionMaker);
            $request = ReportAccessRequest::query()
                ->where('institution_id', $institutionId)
                ->lockForUpdate()
                ->findOrFail($requestId);

            if ($request->status !== 'pending') {
                throw ValidationException::withMessages([
                    'request' => 'This access request has already been decided.',
                ]);
            }

            if ($approve && (! $expiresAt || now()->greaterThanOrEqualTo($expiresAt))) {
                throw ValidationException::withMessages([
                    'expires_at' => 'An approved temporary access grant must have a future expiry.',
                ]);
            }

            $request->update([
                'status' => $approve ? 'approved' : 'denied',
                'decided_by' => $decisionMaker->id,
                'decision_reason' => $decisionReason,
                'expires_at' => $approve ? $expiresAt : null,
                'decided_at' => now(),
            ]);

            $this->notifyDecision($request);

            return $request->refresh();
        });
    }

    private function notifyDecision(ReportAccessRequest $decision): void
    {
        DB::afterCommit(function () use ($decision): void {
            $school = Institution::whereKey($decision->institution_id)->where('status', 'active')->first();
            if (! $school) {
                return;
            }
            $audience = app(NotificationAudienceService::class);
            $members = User::active()->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $school->id)->where('status', 'active'));
            $student = (clone $members)->find($decision->student_id);
            $approved = $decision->status === 'approved';
            if ($student) {
                $audience->academicUpdate($student,
                    $approved ? 'Temporary report access granted' : 'Report access request declined',
                    'Open Report Cards to check your current access. Contact the bursar if you need help.',
                    '/student/reports');
            }
            if (! $approved) {
                return;
            }

            $members->whereHas('institutionRoleAssignments', fn ($roles) => $roles
                ->where('institution_id', $school->id)->where('is_active', true)
                ->whereHas('role', fn ($role) => $role->where('institution_id', $school->id)
                    ->whereJsonContains('permissions', 'finance.access-policy.manage')))
                ->each(function (User $officer) use ($school, $audience, $decision): void {
                    if ($this->institutionAccess->hasPermission($officer, 'finance.access-policy.manage', $school)) {
                        $audience->academicUpdate($officer, 'Report access exception granted',
                            'Review access decision #'.$decision->id.' in school finance. The fee ledger is unchanged.',
                            route('school-academics.index', [], false));
                    }
                });
        });
    }

    private function transition(int $reportId, User $actor, string $from, string $to, array $metadata): AcademicReport
    {
        return DB::transaction(function () use ($reportId, $actor, $from, $to, $metadata): AcademicReport {
            $institutionId = $this->institutionIdFor($actor);
            $report = AcademicReport::query()
                ->where('institution_id', $institutionId)
                ->lockForUpdate()
                ->findOrFail($reportId);

            if ($report->status !== $from) {
                throw ValidationException::withMessages([
                    'report' => "Only {$from} reports can be moved to {$to}.",
                ]);
            }
            if ($to === 'submitted' && $report->revision > 1 && ! $report->results) {
                throw ValidationException::withMessages(['report' => 'Compile the approved corrected marks before submitting this revision.']);
            }

            if ($to === 'published') {
                $institution = \App\Models\Institution::findOrFail($institutionId);
                $metadata['template_snapshot'] = array_replace(ReportCardTemplate::defaults($institution), $institution->report_template ?? []);
                $comments = $report->staff_comments ?? [];
                $scores = collect($report->results)->pluck('score')->filter(fn ($score) => is_numeric($score));
                if ($scores->isNotEmpty()) {
                    $weighted = isset($report->grading_rules_snapshot['weighted']);
                    $maximum = (float) ($report->grading_rules_snapshot['maximum_score'] ?? $report->grading_rules_snapshot['max_score'] ?? 100);
                    $percentage = $weighted ? ($report->academic_summary['average'] ?? null) : $scores->avg() * 100 / ($maximum > 0 ? $maximum : 100);
                    foreach ($report->academicPeriod->report_comment_rules ?? [] as $section => $rules) {
                        if ($percentage === null || isset($comments[$section])) {
                            continue;
                        }
                        $match = collect($rules)->sortByDesc('minimum', SORT_NUMERIC)->first(fn ($rule) => $percentage >= $rule['minimum']);
                        if ($match) {
                            $comments[$section] = $match['comment'];
                        }
                    }
                    if ($weighted && $percentage !== null) {
                        $results = collect($report->results)->whereNotNull('score')->sortByDesc('score')->values();
                        $best = $results->first();
                        $weakest = $results->last();
                        $comments['academics'] ??= "Strongest assessed subject: {$best['item']}. ".($best !== $weakest ? "Focus next on {$weakest['item']}." : 'Review the marked work before the next assessment.');
                        $comments['leadership'] ??= "The term average is {$percentage}%. Use the subject results to plan the next steps in learning.";
                    }
                }
                $metadata['staff_comments'] = $comments;
            }
            $report->update([...$metadata, 'status' => $to]);
            if ($to === 'published') {
                app(ReportVerificationService::class)->issue($report);
                DB::afterCommit(function () use ($report): void {
                    $learner = User::query()->whereKey($report->student_id)
                        ->whereHas('institutionMemberships', fn ($query) => $query
                            ->where('institution_id', $report->institution_id)->where('status', 'active'))->first();
                    if ($learner) {
                        app(NotificationAudienceService::class)->academicUpdate(
                            $learner, 'Report card published',
                            'Your school has published a report. Open Report cards to check access and download your copy.',
                            '/student/reports',
                        );
                    }
                });
            }

            return $report->refresh();
        });
    }

    private function institutionIdFor(User $user): int
    {
        $membership = $this->institutionAccess->currentMembership($user, request());
        abort_unless($membership?->institution instanceof Institution, 404);

        return $membership->institution_id;
    }
}
