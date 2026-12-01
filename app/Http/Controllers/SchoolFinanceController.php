<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\ReportAccessRequest;
use App\Models\StudentFeeCharge;
use App\Models\StudentFeePayment;
use App\Models\User;
use App\Services\AcademicTerminology;
use App\Services\SchoolFeeLedgerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SchoolFinanceController extends Controller
{
    public function index(Request $request): Response
    {
        $studentSearch = trim((string) $request->query('student_search', ''));

        return Inertia::render('dashboard/school/index', [
            'institutionLevel' => app(AcademicTerminology::class)->institutionLevel(),
            'studentSearch' => $studentSearch,
            'students' => User::students()
                ->active()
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
                ->latest('starts_on')
                ->get(['id', 'name', 'level', 'starts_on', 'ends_on']),
            'charges' => StudentFeeCharge::query()
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->latest('id')
                ->limit(50)
                ->get(),
            'payments' => StudentFeePayment::query()
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->whereIn('status', ['pending', 'confirmed', 'reversed'])
                ->latest('id')
                ->limit(50)
                ->get(),
            'reports' => AcademicReport::query()
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->latest('id')
                ->limit(50)
                ->get(),
            'accessRequests' => ReportAccessRequest::query()
                ->with(['student:id,name,email', 'academicPeriod:id,name'])
                ->where('status', 'pending')
                ->latest('id')
                ->limit(50)
                ->get(),
        ]);
    }

    public function storePeriod(Request $request, AcademicTerminology $terminology): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['required', 'date', 'after_or_equal:starts_on'],
            'grading_rules' => ['nullable', 'json'],
        ]);

        $level = $terminology->institutionLevel();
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
            'name' => $data['name'],
            'starts_on' => $data['starts_on'],
            'ends_on' => $data['ends_on'],
            'grading_rules' => $gradingRules,
            'level' => $level,
        ]);

        return back()->with('success', 'Academic period created.');
    }

    public function storeCharge(Request $request, SchoolFeeLedgerService $ledger): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', Rule::exists('users', 'id')->where('role', 'student')->where('status', 1)],
            'academic_period_id' => ['required', 'integer', 'exists:academic_periods,id'],
            'description' => ['required', 'string', 'max:120'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'due_on' => ['nullable', 'date'],
        ]);

        $student = User::students()->active()->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()->findOrFail($data['academic_period_id']);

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

    public function storePayment(Request $request, SchoolFeeLedgerService $ledger): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', Rule::exists('users', 'id')->where('role', 'student')->where('status', 1)],
            'academic_period_id' => ['required', 'integer', 'exists:academic_periods,id'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'method' => ['required', Rule::in(['cash', 'mobile_money', 'bank'])],
            'reference' => ['required', 'string', 'max:120'],
        ]);

        $student = User::students()->active()->findOrFail($data['student_id']);
        $period = AcademicPeriod::query()->findOrFail($data['academic_period_id']);

        $ledger->recordConfirmedPayment(
            $student,
            $period,
            $request->user(),
            (int) $data['amount_ugx'],
            $data['method'],
            $data['reference'],
        );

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
}
