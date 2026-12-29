<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\ClassTuitionPlan;
use App\Models\Institution;
use App\Models\InstitutionAcademicGroup;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionPhysicalExam;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\AcademicGradingScale;
use App\Services\ClassTuitionService;
use App\Services\InstitutionRoleAccess;
use App\Services\SchoolFeeLedgerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Course\Models\CourseEnrollment;
use Modules\Exam\Models\Exam;

class SchoolFinanceController extends Controller
{
    public function index(Request $request, InstitutionRoleAccess $access): Response
    {
        $institution = $this->currentInstitution($request, $access);
        $permissions = $access->permissionsFor($request->user(), $institution);
        $canViewStatements = in_array('finance.statements.view', $permissions, true);
        $canViewPayments = in_array('finance.dashboard.view', $permissions, true);
        $canManageCharges = in_array('finance.charges.manage', $permissions, true);
        $canFindStudents = array_intersect([
            'finance.statements.view', 'finance.access-policy.manage', 'institution.academics.manage', 'finance.charges.manage', 'finance.payments.record',
        ], $permissions) !== [];
        $studentSearch = trim((string) $request->query('student_search', ''));

        return Inertia::render('dashboard/school/index', [
            'institutionLevel' => $institution->academic_level,
            'permissions' => $permissions,
            'paymentTotals' => $canViewStatements
                ? StudentFeePayment::where('institution_id', $institution->id)
                    ->selectRaw('status, SUM(amount_ugx) as total')->groupBy('status')->pluck('total', 'status')
                : [],
            'individualPolicies' => in_array('finance.access-policy.manage', $permissions, true)
                ? \DB::table('individual_result_policies as policy')
                    ->join('academic_periods as period', 'period.id', '=', 'policy.academic_period_id')
                    ->join('users as student', 'student.id', '=', 'policy.student_id')
                    ->where('period.institution_id', $institution->id)
                    ->when($studentSearch !== '', fn ($query) => $query->where(fn ($q) => $q
                        ->where('student.name', 'like', "%{$studentSearch}%")->orWhere('student.email', 'like', "%{$studentSearch}%")))
                    ->orderBy('student.name')->limit(100)
                    ->get(['policy.*', 'period.name as period_name', 'student.name as student_name'])
                : [],
            'studentSearch' => $studentSearch,
            'students' => $canFindStudents ? User::students()
                ->active()
                ->whereHas('institutionMemberships', fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('status', 'active'))
                ->when($studentSearch !== '', function ($query) use ($studentSearch): void {
                    $query->where(function ($query) use ($studentSearch): void {
                        $query->where('name', 'like', "%{$studentSearch}%")
                            ->orWhere('email', 'like', "%{$studentSearch}%");
                    });
                })
                ->orderBy('name')
                ->limit(50)
                ->get(['id', 'name', 'email']) : [],
            'academicZone' => config('app.academic_timezone'),
            'periods' => AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->latest('starts_on')
                ->get([
                    'id',
                    'name',
                    'level',
                    'marks_open_at', 'marks_close_at',
                    'starts_on',
                    'ends_on',
                    'academic_year',
                    'report_balance_limit_ugx',
                    'fee_clearance_percentage',
                    'online_exam_allowance',
                    'physical_results_locked',
                ]),
            'tuitionGroups' => $canManageCharges ? InstitutionAcademicGroup::query()
                ->where('institution_id', $institution->id)->where('is_active', true)
                ->whereDoesntHave('children', fn ($query) => $query->where('is_active', true))
                ->orderBy('name')->get(['id', 'name', 'level_snapshot']) : [],
            'tuitionPlans' => $canManageCharges ? ClassTuitionPlan::query()
                ->whereHas('period', fn ($query) => $query->where('institution_id', $institution->id))
                ->with('group:id,name')->withCount('charges')
                ->get(['id', 'academic_period_id', 'academic_group_id', 'amount_ugx', 'due_on']) : [],
            'charges' => $canViewStatements ? StudentFeeCharge::query()
                ->where('institution_id', $institution->id)
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->latest('id')
                ->limit(50)
                ->get() : [],
            'payments' => $canViewPayments ? StudentFeePayment::query()
                ->where('institution_id', $institution->id)
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->whereIn('status', ['pending', 'confirmed', 'reversed'])
                ->latest('id')
                ->limit(50)
                ->get() : [],
            'accessRequests' => in_array('reports.access.override', $permissions, true)
                ? ReportAccessRequest::query()
                    ->where('institution_id', $institution->id)
                    ->with(['student:id,name,email', 'academicPeriod:id,name'])
                    ->where('status', 'pending')
                    ->latest('id')
                    ->limit(50)
                    ->get()
                : [],
            'publishedReports' => in_array('reports.access.override', $permissions, true)
                ? AcademicReport::query()
                    ->where('institution_id', $institution->id)
                    ->where('status', 'published')
                    ->with(['student:id,name,email', 'academicPeriod:id,name'])
                    ->latest('published_at')
                    ->limit(100)
                    ->get(['id', 'student_id', 'academic_period_id', 'period_name_snapshot'])
                : [],
        ]);
    }

    public function storePeriod(Request $request, InstitutionRoleAccess $access): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['required', 'date', 'after_or_equal:starts_on'],
            'academic_year' => ['nullable', 'string', 'max:24'],
            'use_primary_weights' => ['sometimes', 'boolean'],
            'copy_subjects' => ['sometimes', 'boolean'],
            'grading_rules' => ['nullable', 'json'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $level = $institution->academic_level;
        if (! in_array($level, ['primary', 'secondary', 'tertiary'], true)) {
            return back()->withErrors([
                'institution_level' => 'Choose the institution level in System Settings before creating an academic period.',
            ]);
        }

        $gradingRules = empty($data['grading_rules'])
            ? []
            : json_decode($data['grading_rules'], true, 512, JSON_THROW_ON_ERROR);

        if (! is_array($gradingRules)) {
            return back()->withErrors([
                'grading_rules' => 'Grading rules must be a JSON array or object.',
            ])->withInput();
        }

        $attributes = [
            'institution_id' => $institution->id,
            'name' => $data['name'],
            'starts_on' => $data['starts_on'],
            'ends_on' => $data['ends_on'],
            'grading_rules' => ($data['use_primary_weights'] ?? false) && $level === 'primary'
                ? [...$gradingRules, 'weighted' => \App\Services\WeightedAcademicResults::primaryDefaults()] : $gradingRules,
            'academic_year' => $data['academic_year'] ?? null,
            'level' => $level,
        ];
        $copied = DB::transaction(function () use ($institution, $attributes, $data, $request): int {
            $institution = Institution::query()->lockForUpdate()->findOrFail($institution->id);
            $defaults = $institution->academic_defaults[$attributes['level']] ?? [];
            if (! empty($defaults['grades'])) {
                $attributes['grading_rules'] = AcademicGradingScale::withSchoolBands($attributes['grading_rules'], $defaults['grades']);
            }
            $period = AcademicPeriod::query()->create([...($defaults['result_access'] ?? []), ...$attributes]);
            if (empty($data['copy_subjects'])) {
                return 0;
            }
            $previous = $institution->academicPeriods()->where('level', $period->level)
                ->whereDate('starts_on', '<', $period->starts_on)
                ->whereHas('teachingAssignments', fn ($query) => $query->where('is_active', true))
                ->latest('starts_on')->latest('id')->first();
            if (! $previous) {
                return 0;
            }

            $assignments = $previous->teachingAssignments()->where('institution_id', $institution->id)->where('is_active', true)
                ->whereHas('academicGroup', fn ($query) => $query->where('is_active', true))
                ->whereHas('teacher', fn ($query) => $query->active()->whereHas('institutionMemberships', fn ($membership) => $membership
                    ->where('institution_id', $institution->id)->where('status', 'active')))->get();
            foreach ($assignments as $assignment) {
                $assignment->replicate()->fill([
                    'academic_period_id' => $period->id, 'period_name_snapshot' => $period->name,
                    'assigned_by' => $request->user()->id,
                ])->save();
            }

            return $assignments->count();
        });

        return back()->with('success', $copied ? "Academic period created with {$copied} teaching assignments. Learners enroll when it opens." : 'Academic period created.');
    }

    public function marksWindow(Request $request, AcademicPeriod $period, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($period->institution_id === $institution->id, 404);
        $data = $request->validate([
            'opens' => ['required', 'date_format:Y-m-d\TH:i'],
            'closes' => ['required', 'date_format:Y-m-d\TH:i', 'after:opens'],
        ]);
        $zone = config('app.academic_timezone');
        DB::transaction(function () use ($period, $data, $zone, $request): void {
            $term = AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $term->marks_open_at = \Illuminate\Support\Carbon::parse($data['opens'], $zone)->utc();
            $term->marks_close_at = \Illuminate\Support\Carbon::parse($data['closes'], $zone)->utc();
            $term->save();
            \App\Models\InstitutionAuditLog::create([
                'institution_id' => $term->institution_id, 'actor_user_id' => $request->user()->id,
                'action' => 'marks.window_updated', 'details' => ['period_id' => $term->id, ...$data, 'timezone' => $zone],
            ]);
        });

        return back()->with('success', 'Marks entry dates saved.');
    }

    public function updatePeriod(Request $request, AcademicPeriod $period, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($period->institution_id === $institution->id, 404);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'academic_year' => ['nullable', 'string', 'max:24'],
            'starts_on' => ['required', 'date_format:Y-m-d'],
            'ends_on' => ['required', 'date_format:Y-m-d', 'after_or_equal:starts_on'],
        ]);

        DB::transaction(function () use ($period, $data, $request): void {
            $locked = AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
            $before = $locked->only(array_keys($data));
            $hasRecords = $this->periodHasRecords($locked);
            if ($hasRecords && ($locked->starts_on->toDateString() !== $data['starts_on']
                || $locked->ends_on->toDateString() !== $data['ends_on'])) {
                throw ValidationException::withMessages(['starts_on' => 'This period has learner, exam, finance or report records. Its name and academic year can still be corrected.']);
            }
            $locked->update($data);
            if (! $hasRecords && $locked->wasChanged('name')) {
                $locked->teachingAssignments()->update(['period_name_snapshot' => $locked->name]);
            }
            if ($locked->wasChanged()) {
                InstitutionAuditLog::create([
                    'institution_id' => $locked->institution_id, 'actor_user_id' => $request->user()->id,
                    'action' => 'academic_period.updated', 'details' => ['period_id' => $locked->id, 'before' => $before, 'after' => $data],
                ]);
            }
        });

        return back()->with('success', 'Scheduled period updated.');
    }

    public function deletePeriod(Request $request, AcademicPeriod $period, InstitutionRoleAccess $access): RedirectResponse
    {
        $institution = $this->currentInstitution($request, $access);
        abort_unless($period->institution_id === $institution->id, 404);

        try {
            DB::transaction(function () use ($period, $request): void {
                $locked = AcademicPeriod::query()->lockForUpdate()->findOrFail($period->id);
                if ($this->periodHasRecords($locked)) {
                    throw ValidationException::withMessages(['period' => 'Delete is available only for unused periods. This period has learner, exam, finance or report records.']);
                }
                $assignments = $locked->teachingAssignments()->delete();
                InstitutionAuditLog::create([
                    'institution_id' => $locked->institution_id, 'actor_user_id' => $request->user()->id,
                    'action' => 'academic_period.deleted', 'details' => ['period_id' => $locked->id, 'name' => $locked->name, 'assignments_removed' => $assignments],
                ]);
                $locked->delete();
            });
        } catch (\Illuminate\Database\QueryException $exception) {
            if ((string) $exception->getCode() !== '23000') {
                throw $exception;
            }
            throw ValidationException::withMessages(['period' => 'A related record still uses this period. It has been kept.']);
        }

        return back()->with('success', 'Unused period deleted.');
    }

    private function periodHasRecords(AcademicPeriod $period): bool
    {
        $assignments = $period->teachingAssignments();
        return $period->enrollments()->exists() || $period->markSubmissions()->exists() || $period->reports()->exists()
            || $period->charges()->exists() || $period->payments()->exists()
            || ClassTuitionPlan::query()->where('academic_period_id', $period->id)->exists()
            || ReportAccessRequest::query()->where('academic_period_id', $period->id)->exists()
            || DB::table('individual_result_policies')->where('academic_period_id', $period->id)->exists()
            || Exam::query()->where('academic_period_id', $period->id)->exists()
            || InstitutionPhysicalExam::query()->whereIn('teaching_assignment_id', (clone $assignments)->select('id'))->exists()
            || CourseEnrollment::query()->whereIn('course_id', $assignments->whereNotNull('lms_course_id')->select('lms_course_id'))
                ->whereHas('user.institutionMemberships', fn ($membership) => $membership->where('institution_id', $period->institution_id))
                ->whereDate('entry_date', '>=', $period->starts_on)->whereDate('entry_date', '<=', $period->ends_on)->exists();
    }

    public function updateAccessPolicy(
        Request $request,
        AcademicPeriod $period,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $data = $request->validate([
            'report_balance_limit_ugx' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:999999999999'],
            'fee_clearance_percentage' => ['required', 'integer', 'min:0', 'max:100'],
            'online_exam_allowance' => ['required', 'integer', 'min:0', 'max:1000'],
            'physical_results_locked' => ['required', 'boolean'],
            'reuse_for_new_periods' => ['sometimes', 'boolean'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($period->id);

        $policy = [
            'report_balance_limit_ugx' => array_key_exists('report_balance_limit_ugx', $data)
                ? $data['report_balance_limit_ugx'] : $period->report_balance_limit_ugx,
            'fee_clearance_percentage' => $data['fee_clearance_percentage'],
            'online_exam_allowance' => $data['online_exam_allowance'],
            'physical_results_locked' => $data['physical_results_locked'],
        ];
        DB::transaction(function () use ($institution, $period, $policy, $data): void {
            $school = Institution::query()->lockForUpdate()->findOrFail($institution->id);
            $period->update($policy);
            if ($data['reuse_for_new_periods'] ?? false) {
                $defaults = $school->academic_defaults ?? [];
                $defaults[$period->level]['result_access'] = $policy;
                $school->forceFill(['academic_defaults' => $defaults])->save();
            }
        });

        return back()->with('success', ($data['reuse_for_new_periods'] ?? false)
            ? 'Result access saved for this period and set as the default for newly created periods at this school level.'
            : 'Academic result access policy updated.');
    }

    public function updateIndividualPolicy(Request $request, AcademicPeriod $period, InstitutionRoleAccess $access): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'target' => ['required_unless:reset,true', 'nullable', 'integer', 'min:0', 'max:100'],
            'held' => ['required', 'boolean'],
            'reset' => ['required', 'boolean'],
            'reason' => ['required', 'string', 'max:500'],
        ]);
        $institution = $this->currentInstitution($request, $access);
        abort_unless($period->institution_id === $institution->id, 404);
        abort_unless($institution->memberships()->where('user_id', $data['student_id'])->where('status', 'active')
            ->whereHas('user', fn ($query) => $query->students())->exists(), 404);

        \DB::transaction(function () use ($request, $period, $data, $institution): void {
            $key = ['academic_period_id' => $period->id, 'student_id' => $data['student_id']];
            if ($data['reset']) {
                \DB::table('individual_result_policies')->where($key)->delete();
            } else {
                \DB::table('individual_result_policies')->upsert(
                    [$key + ['target' => $data['target'], 'held' => $data['held']]],
                    array_keys($key), ['target', 'held'],
                );
            }
            \App\Models\InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'actor_user_id' => $request->user()->id,
                'subject_user_id' => $data['student_id'],
                'action' => 'individual_result_policy.updated',
                'details' => $data + $key,
                'created_at' => now(),
            ]);
        });

        return back()->with('success', 'Learner result access policy saved.');
    }

    public function grantTemporaryAccess(
        Request $request,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $data = $request->validate([
            'report_id' => ['required', 'integer'],
            'balance_ceiling_ugx' => ['nullable', 'integer', 'min:0', 'max:999999999999'],
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
            'expires_at' => ['required', 'date', 'after:now'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $report = AcademicReport::query()
            ->where('institution_id', $institution->id)
            ->where('status', 'published')
            ->with('student')
            ->findOrFail($data['report_id']);
        abort_unless($report->student, 404);
        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        $reports->grantTemporaryAccess(
            $report->student,
            $report->academic_period_id,
            $actor,
            $data['reason'],
            $data['expires_at'],
            isset($data['balance_ceiling_ugx']) ? (int) $data['balance_ceiling_ugx'] : null,
        );

        return back()->with('success', 'Report access grant saved for the selected student and period.');
    }

    public function storeClassTuition(Request $request, InstitutionRoleAccess $access, ClassTuitionService $tuition): RedirectResponse
    {
        $data = $request->validate([
            'academic_period_id' => ['required', 'integer'],
            'academic_group_id' => ['required', 'integer'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'due_on' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $institution = $this->currentInstitution($request, $access);
        $period = AcademicPeriod::where('institution_id', $institution->id)->findOrFail($data['academic_period_id']);
        $group = InstitutionAcademicGroup::where('institution_id', $institution->id)
            ->where('is_active', true)
            ->whereDoesntHave('children', fn ($query) => $query->where('is_active', true))
            ->findOrFail($data['academic_group_id']);
        if ($group->level_snapshot !== $period->level) {
            throw ValidationException::withMessages(['academic_group_id' => 'Choose a group that matches the period’s institution level.']);
        }

        $issued = $tuition->save($period, $group, $request->user(), (int) $data['amount_ugx'], $data['due_on'] ?? null);

        return back()->with('success', "Class tuition saved. Learner charges created: {$issued}.");
    }

    public function storeCharge(
        Request $request,
        SchoolFeeLedgerService $ledger,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
            'description' => ['required', 'string', 'max:120'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'due_on' => ['nullable', 'date'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $student = User::students()->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($data['academic_period_id']);

        $ledger->issueCharge(
            $student,
            $period,
            $request->user(),
            $data['description'],
            (int) $data['amount_ugx'],
            $data['due_on'] ?? null,
        );

        return back()->with('success', 'Fee charge issued to the student ledger.');
    }

    public function paymentSummary(Request $request, InstitutionRoleAccess $access, SchoolFeeLedgerService $ledger): JsonResponse
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
        ]);
        $institution = $this->currentInstitution($request, $access);
        $student = User::students()->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)->where('status', 'active'))
            ->findOrFail($data['student_id']);
        $period = AcademicPeriod::where('institution_id', $institution->id)->findOrFail($data['academic_period_id']);

        return response()->json($ledger->paymentSummary($student, $period))->header('Cache-Control', 'private, no-store');
    }

    public function storePayment(
        Request $request,
        SchoolFeeLedgerService $ledger,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => ['required', 'integer'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'method' => ['required', Rule::in(['cash', 'mobile_money', 'bank'])],
            'reference' => ['required', 'string', 'max:120'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $student = User::students()->active()
            ->whereHas('institutionMemberships', fn ($query) => $query
                ->where('institution_id', $institution->id)
                ->where('status', 'active'))
            ->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($data['academic_period_id']);

        $actor = $request->user();
        abort_unless($actor instanceof User, 401);

        if ($access->hasPermission($actor, 'finance.payments.verify', $institution)) {
            $ledger->recordConfirmedPayment(
                $student,
                $period,
                $actor,
                (int) $data['amount_ugx'],
                $data['method'],
                $data['reference'],
            );
            return back()->with('success', 'Payment verified and applied to the learner’s balance.');
        }

        $ledger->recordPendingPayment($student, $period, (int) $data['amount_ugx'], $data['method'], $data['reference']);

        return back()->with('success', 'Payment saved for verification. The learner’s balance will update after confirmation.');
    }

    public function confirmPayment(Request $request, StudentFeePayment $payment, SchoolFeeLedgerService $ledger): RedirectResponse
    {
        $ledger->confirmPayment($payment->id, $request->user());

        return back()->with('success', 'Payment confirmed and allocated.');
    }

    public function reversePayment(Request $request, StudentFeePayment $payment, SchoolFeeLedgerService $ledger): RedirectResponse
    {
        $data = $request->validate([
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $ledger->reversePayment($payment->id, $request->user(), $data['reason']);

        return back()->with('success', 'Payment reversed. The student balance has been recalculated.');
    }

    private function currentInstitution(Request $request, InstitutionRoleAccess $access): Institution
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $membership = $access->currentMembership($user, $request);
        abort_unless($membership instanceof InstitutionMembership && $membership->institution, 403);

        return $membership->institution;
    }
}
