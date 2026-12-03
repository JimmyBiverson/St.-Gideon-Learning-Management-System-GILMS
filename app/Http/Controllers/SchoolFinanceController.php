<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionRoleAccess;
use App\Services\SchoolFeeLedgerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SchoolFinanceController extends Controller
{
    public function index(Request $request, InstitutionRoleAccess $access): Response
    {
        $institution = $this->currentInstitution($request, $access);
        $permissions = $access->permissionsFor($request->user(), $institution);
        $studentSearch = trim((string) $request->query('student_search', ''));

        return Inertia::render('dashboard/school/index', [
            'institutionLevel' => $institution->academic_level,
            'permissions' => $permissions,
            'studentSearch' => $studentSearch,
            'students' => User::students()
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
                ->get(['id', 'name', 'email']),
            'periods' => AcademicPeriod::query()
                ->where('institution_id', $institution->id)
                ->latest('starts_on')
                ->get([
                    'id',
                    'name',
                    'level',
                    'starts_on',
                    'ends_on',
                    'fee_clearance_percentage',
                    'online_exam_allowance',
                    'physical_results_locked',
                ]),
            'charges' => StudentFeeCharge::query()
                ->where('institution_id', $institution->id)
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->latest('id')
                ->limit(50)
                ->get(),
            'payments' => StudentFeePayment::query()
                ->where('institution_id', $institution->id)
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->whereIn('status', ['pending', 'confirmed', 'reversed'])
                ->latest('id')
                ->limit(50)
                ->get(),
            'reports' => in_array('reports.view', $permissions, true)
                ? AcademicReport::query()
                    ->where('institution_id', $institution->id)
                    ->with(['student:id,name,email', 'academicPeriod:id,name'])
                    ->latest('id')
                    ->limit(50)
                    ->get()
                : [],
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

        AcademicPeriod::query()->create([
            'institution_id' => $institution->id,
            'name' => $data['name'],
            'starts_on' => $data['starts_on'],
            'ends_on' => $data['ends_on'],
            'grading_rules' => $gradingRules,
            'level' => $level,
        ]);

        return back()->with('success', 'Academic period created.');
    }

    public function updateAccessPolicy(
        Request $request,
        AcademicPeriod $period,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $data = $request->validate([
            'fee_clearance_percentage' => ['required', 'integer', 'min:0', 'max:100'],
            'online_exam_allowance' => ['required', 'integer', 'min:0', 'max:1000'],
            'physical_results_locked' => ['required', 'boolean'],
        ]);

        $institution = $this->currentInstitution($request, $access);
        $period = AcademicPeriod::query()
            ->where('institution_id', $institution->id)
            ->findOrFail($period->id);

        $period->update([
            'fee_clearance_percentage' => $data['fee_clearance_percentage'],
            'online_exam_allowance' => $data['online_exam_allowance'],
            'physical_results_locked' => $data['physical_results_locked'],
        ]);

        return back()->with('success', 'Academic result access policy updated.');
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
        } else {
            $ledger->recordPendingPayment(
                $student,
                $period,
                (int) $data['amount_ugx'],
                $data['method'],
                $data['reference'],
            );
        }

        return back()->with('success', 'Payment recorded and allocated to the student ledger.');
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
