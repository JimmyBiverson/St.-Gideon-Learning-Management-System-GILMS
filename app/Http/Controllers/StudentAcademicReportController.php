<?php

namespace App\Http\Controllers;

use App\Models\AcademicReport;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionRoleAccess;
use App\Services\OnlineExamAccessService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentAcademicReportController extends Controller
{
    public function show(
        Request $request,
        AcademicReport $report,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
        OnlineExamAccessService $onlineExamAccess,
    ): Response {
        abort_unless(
            $report->student_id === $request->user()->id
                && $report->status === 'published'
                && $report->institution_id === $this->institutionId($request, $access),
            404,
        );

        $access = $reports->accessDecision($request->user(), $report->academic_period_id);
        $onlineResults = $access['digital_accessible'] ? $onlineExamAccess->reportResults(
            $request->user(),
            $report->academic_period_id,
            $report->online_results ?? [],
        ) : [];
        $pendingRequest = ReportAccessRequest::query()
            ->where('student_id', $request->user()->id)
            ->where('academic_period_id', $report->academic_period_id)
            ->where('status', 'pending')
            ->latest('id')
            ->first();

        return Inertia::render('student/report', [
            'report' => [
                'id' => $report->id,
                'period_id' => $report->academic_period_id,
                'period_name' => $report->period_name_snapshot,
                'level' => $report->level_snapshot,
                'summary' => $access['accessible'] ? $report->summary : null,
                'staff_comments' => $access['accessible'] ? ($report->staff_comments ?? []) : null,
                'results' => $access['accessible'] ? $report->results : null,
                'online_results' => $onlineResults,
                'published_at' => $report->published_at?->toIso8601String(),
            ],
            'access' => $access,
            'pendingRequest' => $pendingRequest ? [
                'id' => $pendingRequest->id,
                'reason' => $pendingRequest->reason,
                'requested_at' => $pendingRequest->created_at?->toIso8601String(),
            ] : null,
        ]);
    }

    public function download(
        Request $request,
        AcademicReport $report,
        AcademicReportAccessService $reports,
        InstitutionRoleAccess $access,
        OnlineExamAccessService $onlineExamAccess,
    ) {
        abort_unless(
            $report->student_id === $request->user()->id
                && $report->status === 'published'
                && $report->institution_id === $this->institutionId($request, $access),
            404,
        );
        $accessDecision = $reports->accessDecision($request->user(), $report->academic_period_id);
        abort_unless($accessDecision['digital_accessible'], 403);
        $onlineResults = $onlineExamAccess->reportResults(
            $request->user(),
            $report->academic_period_id,
            $report->online_results ?? [],
        );
        abort_unless($accessDecision['accessible'] || $onlineResults !== [], 403);

        return response()->streamDownload(function () use ($request, $report, $accessDecision, $onlineResults): void {
            $stream = fopen('php://output', 'w');
            if ($stream === false) {
                throw new \RuntimeException('Unable to create the academic report download.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            fputcsv($stream, ['Student', $request->user()->name], ',', '"', '\\');
            fputcsv($stream, ['Academic period', $report->period_name_snapshot], ',', '"', '\\');
            fputcsv($stream, ['Institution level', $report->level_snapshot], ',', '"', '\\');
            fputcsv($stream, [], ',', '"', '\\');
            if ($accessDecision['accessible']) {
                fputcsv($stream, ['Physical exam results'], ',', '"', '\\');
                fputcsv($stream, ['Learning area', 'Score', 'Grade', 'Comment'], ',', '"', '\\');

                foreach ($report->results as $result) {
                    fputcsv($stream, [
                        $result['item'] ?? '',
                        $result['score'] ?? '',
                        $result['grade'] ?? '',
                        $result['comment'] ?? '',
                    ], ',', '"', '\\');
                }
            }

            if ($onlineResults !== []) {
                fputcsv($stream, [], ',', '"', '\\');
                fputcsv($stream, ['Online exam results'], ',', '"', '\\');
                fputcsv($stream, ['Exam', 'Score', 'Total marks', 'Percentage', 'Attempted at'], ',', '"', '\\');

                foreach ($onlineResults as $result) {
                    fputcsv($stream, [
                        $result['exam'],
                        $result['score'],
                        $result['total_marks'],
                        $result['percentage'],
                        $result['attempted_at'],
                    ], ',', '"', '\\');
                }
            }

            if ($accessDecision['accessible'] && $report->summary) {
                fputcsv($stream, [], ',', '"', '\\');
                fputcsv($stream, ['Report comment', $report->summary], ',', '"', '\\');
            }
            if ($accessDecision['accessible']) {
                foreach ($report->staff_comments ?? [] as $section => $comment) {
                    fputcsv($stream, [$section === 'leadership' ? 'School leadership comment' : 'Academic office comment', $comment], ',', '"', '\\');
                }
            }

            fclose($stream);
        }, "academic-report-{$report->id}.csv", [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function requestAccess(
        Request $request,
        int $periodId,
        AcademicReportAccessService $reports,
    ): RedirectResponse {
        $data = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        $reports->requestTemporaryAccess(
            $request->user(),
            $periodId,
            $data['reason'],
        );

        return back()->with('success', 'Your temporary report-access request was sent for review.');
    }

    private function institutionId(Request $request, InstitutionRoleAccess $access): int
    {
        $membership = $access->currentMembership($request->user(), $request);
        abort_unless($membership instanceof InstitutionMembership, 404);

        return $membership->institution_id;
    }
}
