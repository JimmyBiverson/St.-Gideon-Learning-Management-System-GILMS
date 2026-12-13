<?php

namespace App\Http\Controllers;

use App\Models\AcademicReport;
use App\Models\AcademicReportVersion;
use App\Services\AcademicReportAccessService;
use App\Services\AcademicReportDocument;
use App\Services\InstitutionRoleAccess;
use Illuminate\Http\Request;

class AcademicReportDocumentController extends Controller
{
    public function verify(string $token)
    {
        $version = AcademicReportVersion::where('verification_hash', hash('sha256', $token))->firstOrFail();

        return response()->view('academic.verify', ['reference' => $version->reference, 'status' => $version->status], 200, [
            'Cache-Control' => 'no-store', 'Referrer-Policy' => 'no-referrer', 'X-Robots-Tag' => 'noindex, nofollow',
        ]);
    }

    public function student(Request $request, AcademicReport $report, InstitutionRoleAccess $institution, AcademicReportAccessService $access, AcademicReportDocument $documents)
    {
        $actor = $request->user();
        $membership = $institution->currentMembership($actor, $request);
        abort_unless($report->status === 'published' && $report->institution_id === $membership?->institution_id, 404);
        abort_unless($report->student_id === $actor->id || $this->linkedLearners($membership->institution_id, $actor->id)
            ->where('student_id', $report->student_id)->exists(), 404);
        abort_unless($access->accessDecision($report->student, $report->academic_period_id)['accessible'], 403);

        return $this->render($request, [$documents->data($report)], $documents, 'report-card.pdf');
    }

    public function guardians(Request $request, InstitutionRoleAccess $access)
    {
        $membership = $access->currentMembership($request->user(), $request);
        abort_unless($membership, 404);
        $reports = AcademicReport::where('institution_id', $membership->institution_id)->where('status', 'published')
            ->whereIn('student_id', $this->linkedLearners($membership->institution_id, $request->user()->id)->select('student_id'))
            ->with('student:id,name')->orderByDesc('published_at')->paginate(25);

        return response()->view('academic.guardian-reports', ['reports' => $reports], 200, ['Cache-Control' => 'private, no-store']);
    }

    private function linkedLearners(int $institutionId, int $guardianId): \Illuminate\Database\Query\Builder
    {
        return \Illuminate\Support\Facades\DB::table('institution_guardian_learners')->where('institution_id', $institutionId)
            ->where('guardian_id', $guardianId)->whereIn('student_id', \App\Models\InstitutionMembership::query()
                ->where('institution_id', $institutionId)->where('status', 'active')->select('user_id'));
    }

    public function sample(Request $request, InstitutionRoleAccess $access, AcademicReportDocument $documents)
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution
            ?? new \App\Models\Institution(['name' => 'School report sample']);

        return $this->render($request, [$documents->sample($institution)], $documents, 'gilms-sample-primary-report.pdf');
    }

    public function templatePreview(Request $request, InstitutionRoleAccess $access, AcademicReportDocument $documents)
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        abort_unless($institution, 404);
        $card = $documents->sample($institution);
        $template = \App\Services\ReportCardTemplate::preview($institution, $institution->report_template);
        if ($request->isMethod('post')) {
            $data = $request->validate(\App\Services\ReportCardTemplate::rules());
            foreach (['logo', 'signature'] as $kind) {
                if ($image = $request->file($kind)) {
                    $template[$kind] = 'data:'.$image->getMimeType().';base64,'.base64_encode($image->get());
                } elseif ($request->boolean("remove_{$kind}")) {
                    $template[$kind] = null;
                }
                unset($data[$kind], $data["remove_{$kind}"]);
            }
            $template = array_replace($template, $data);
        }
        $card['template'] = $template;

        return $this->render($request, [$card], $documents, 'gilms-template-preview.pdf');
    }

    public function staff(Request $request, AcademicReport $report, InstitutionRoleAccess $access, AcademicReportDocument $documents)
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        abort_unless($institution && $report->institution_id === $institution->id, 404);
        abort_unless($access->hasPermission($request->user(), 'reports.approve', $institution, $request)
            || $access->hasPermission($request->user(), 'reports.publish', $institution, $request), 403);

        return $this->render($request, [$documents->data($report)], $documents, 'report-card.pdf');
    }

    public function bulk(Request $request, InstitutionRoleAccess $access, AcademicReportDocument $documents)
    {
        $institution = $access->currentMembership($request->user(), $request)?->institution;
        abort_unless($institution && $access->hasPermission($request->user(), 'reports.publish', $institution, $request), 403);
        $data = $request->validate(['period' => ['required', 'integer'], 'group' => ['required', 'integer']]);
        $reports = AcademicReport::where('institution_id', $institution->id)->where('academic_period_id', $data['period'])
            ->where('status', 'published')->whereIn('student_id', \App\Models\InstitutionAcademicEnrollment::query()
                ->where('institution_id', $institution->id)->where('academic_period_id', $data['period'])
                ->where('academic_group_id', $data['group'])->select('student_id'))
            ->limit(51)->get();
        abort_if($reports->isEmpty(), 404);
        abort_if($reports->count() > 50, 422, 'This export exceeds 50 reports. Export individual reports or select a smaller stream.');

        return $this->render($request, $reports->map(fn ($report) => $documents->data($report))->all(), $documents, 'class-report-cards.pdf');
    }

    private function render(Request $request, array $cards, AcademicReportDocument $documents, string $filename)
    {
        $headers = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff', 'Referrer-Policy' => 'no-referrer', 'X-Robots-Tag' => 'noindex, nofollow'];
        if ($request->boolean('pdf')) {
            return response($documents->pdf($cards), 200, $headers + [
                'Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            ]);
        }

        return response()->view('academic.report-cards', ['cards' => $cards, 'pdf' => false], 200, $headers);
    }
}
