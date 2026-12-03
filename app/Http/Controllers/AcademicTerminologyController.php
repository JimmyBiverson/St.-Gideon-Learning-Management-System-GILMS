<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateAcademicTerminologyRequest;
use App\Models\InstitutionMembership;
use App\Models\User;
use App\Services\AcademicTerminology;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class AcademicTerminologyController extends Controller
{
    public function update(
        UpdateAcademicTerminologyRequest $request,
        AcademicTerminology $terminology,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        $membership = $access->currentMembership($user, $request);
        abort_unless($membership instanceof InstitutionMembership && $membership->institution, 403);
        $data = $request->validated();

        DB::transaction(function () use ($data, $membership, $terminology): void {
            $terminology->forInstitution($membership->institution)->save($data);

            if (array_key_exists('level', $data)) {
                $membership->institution->update(['academic_level' => $data['level']]);
            }
        });

        return back()->with('success', 'Institution configuration updated successfully.');
    }
}
