<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Services\SchoolFeeLedgerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class StudentFinanceController extends Controller
{
    public function requestPayment(Request $request, SchoolFeeLedgerService $ledger): RedirectResponse
    {
        $data = $request->validate([
            'academic_period_id' => ['required', 'integer', 'exists:academic_periods,id'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'reference' => ['required', 'string', 'max:120'],
        ]);

        $period = AcademicPeriod::query()->findOrFail($data['academic_period_id']);
        $ledger->requestMobilePayment(
            $request->user(),
            $period,
            (int) $data['amount_ugx'],
            $data['reference'],
        );

        return back()->with('success', 'Payment reference submitted. It will be allocated after verification.');
    }
}
