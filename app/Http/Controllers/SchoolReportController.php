<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\AcademicReport;
use App\Models\Institution;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Models\User;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SchoolReportController extends Controller
{
    public function store(
        Request $request,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
    ): RedirectResponse
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer'],
            'academic_period_id' => [
                'required',
                'integer',
                Rule::unique('academic_reports', 'academic_period_id')
                    ->where('student_id', (int) $request->input('student_id')),
            ],
            'summary' => ['nullable', 'string', 'max:2000'],
            'results' => ['required', 'array', 'min:1', 'max:30'],
            'results.*.item' => ['required', 'string', 'max:80'],
            'results.*.score' => ['nullable', 'numeric', 'min:0'],
            'results.*.grade' => ['nullable', 'string', 'max:12'],
            'results.*.comment' => ['nullable', 'string', 'max:500'],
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

        $reports->createReport(
            $student,
            $period,
            $request->user(),
            $data['results'],
            $data['summary'] ?? null,
        );

        return back()->with('success', 'Academic report saved as a draft.');
    }

    public function submit(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->submit($report->id, request()->user());

        return back()->with('success', 'Academic report submitted for approval.');
    }

    public function approve(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->approve($report->id, request()->user());

        return back()->with('success', 'Academic report approved.');
    }

    public function publish(AcademicReport $report, AcademicReportAccessService $reports): RedirectResponse
    {
        $reports->publish($report->id, request()->user());

        return back()->with('success', 'Academic report published to the student portal.');
    }

    public function decideAccessRequest(
        Request $request,
        ReportAccessRequest $accessRequest,
        AcademicReportAccessService $reports,
    ): RedirectResponse {
        $data = $request->validate([
            'decision' => ['required', Rule::in(['approve', 'deny'])],
            'decision_reason' => ['nullable', 'string', 'max:1000'],
            'expires_at' => ['required_if:decision,approve', 'nullable', 'date', 'after:now'],
        ]);

        $reports->decideAccessRequest(
            $accessRequest->id,
            $request->user(),
            $data['decision'] === 'approve',
            $data['decision_reason'] ?? null,
            $data['expires_at'] ?? null,
        );

        return back()->with(
            'success',
            $data['decision'] === 'approve'
                ? 'Temporary report access granted until the selected expiry.'
                : 'Temporary report access request declined.',
        );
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
