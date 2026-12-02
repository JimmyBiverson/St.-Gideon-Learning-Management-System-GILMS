<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\InstitutionMembership;
use App\Services\SchoolFeeLedgerService;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class StudentFinanceController extends Controller
{
    public function requestPayment(
        Request $request,
        SchoolFeeLedgerService $ledger,
        InstitutionRoleAccess $access,
    ): RedirectResponse
    {
        $data = $request->validate([
            'academic_period_id' => ['required', 'integer'],
            'amount_ugx' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'reference' => ['required', 'string', 'max:120'],
        ]);

        $membership = $access->currentMembership($request->user(), $request);
        abort_unless($membership instanceof InstitutionMembership, 404);
        $period = AcademicPeriod::query()
            ->where('institution_id', $membership->institution_id)
            ->findOrFail($data['academic_period_id']);
        $ledger->requestMobilePayment(
            $request->user(),
            $period,
            (int) $data['amount_ugx'],
            $data['reference'],
        );

        return back()->with('success', 'Payment reference submitted. It will be allocated after verification.');
    }
}
