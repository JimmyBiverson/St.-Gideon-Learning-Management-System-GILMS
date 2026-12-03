<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InstitutionWorkspaceController extends Controller
{
    public function show(Request $request, InstitutionRoleAccess $access): Response
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        abort_unless($institution, 404);
        $permissions = $access->permissionsFor($request->user(), $institution, $request);
        $periods = AcademicPeriod::where('institution_id', $institution->id)
            ->whereDate('ends_on', '>=', now()->toDateString())
            ->orderBy('starts_on')->limit(12)->get(['id', 'name', 'starts_on', 'ends_on']);

        return Inertia::render('dashboard/institution-workspace', [
            'periods' => $periods,
            'shortcuts' => collect([
                ['permission' => 'finance.dashboard.view', 'route' => 'school-academics.index', 'label' => 'Finance and clearance'],
                ['permission' => 'reports.view', 'route' => 'school-academics.reports.index', 'label' => 'Academic reports'],
                ['permission' => 'institution.students.manage', 'route' => 'school-academics.rosters.index', 'label' => 'Academic rosters'],
                ['permission' => 'institution.roles.manage', 'route' => 'institution-access.index', 'label' => 'Staff roles'],
            ])->filter(fn ($item) => in_array($item['permission'], $permissions, true))
                ->map(fn ($item) => ['label' => $item['label'], 'href' => route($item['route'], [], false)])->values(),
        ]);
    }
}
