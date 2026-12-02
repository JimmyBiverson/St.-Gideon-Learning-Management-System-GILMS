<?php

namespace App\Http\Controllers;

use App\Models\AcademicReport;
use App\Models\InstitutionMembership;
use App\Models\ReportAccessRequest;
use App\Services\AcademicReportAccessService;
use App\Services\InstitutionRoleAccess;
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
    ): Response {
        abort_unless(
            $report->student_id === $request->user()->id
                && $report->status === 'published'
                && $report->institution_id === $this->institutionId($request, $access),
            404,
        );

        $access = $reports->accessDecision($request->user(), $report->academic_period_id);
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
                'results' => $access['accessible'] ? $report->results : null,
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
    ) {
        abort_unless(
            $report->student_id === $request->user()->id
                && $report->status === 'published'
                && $report->institution_id === $this->institutionId($request, $access),
            404,
        );
        abort_unless(
            $reports->accessDecision($request->user(), $report->academic_period_id)['accessible'],
            403,
            'This published report is held until the outstanding balance is cleared or temporary access is granted.',
        );

        return response()->streamDownload(function () use ($request, $report): void {
            $stream = fopen('php://output', 'w');
            if ($stream === false) {
                throw new \RuntimeException('Unable to create the academic report download.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            fputcsv($stream, ['Student', $request->user()->name], ',', '"', '\\');
            fputcsv($stream, ['Academic period', $report->period_name_snapshot], ',', '"', '\\');
            fputcsv($stream, ['Institution level', $report->level_snapshot], ',', '"', '\\');
            fputcsv($stream, [], ',', '"', '\\');

            $physicalResults = array_filter(
                $report->results,
                fn (array $result): bool => ($result['assessment_type'] ?? 'physical') === 'physical',
            );
            $onlineResults = array_filter(
                $report->results,
                fn (array $result): bool => ($result['assessment_type'] ?? 'physical') === 'online_exam',
            );

            fputcsv($stream, ['Physical examination marks (teacher assessed)'], ',', '"', '\\');
            fputcsv($stream, ['Learning area', 'Score', 'Grade', 'Teacher comment'], ',', '"', '\\');

            foreach ($physicalResults as $result) {
                fputcsv($stream, [
                    $result['item'] ?? '',
                    $result['score'] ?? '',
                    $result['grade'] ?? '',
                    $result['comment'] ?? '',
                ], ',', '"', '\\');
            }

            fputcsv($stream, [], ',', '"', '\\');
            fputcsv($stream, ['Online examination results'], ',', '"', '\\');
            fputcsv($stream, ['Exam', 'Learning area', 'Attempt', 'Score', 'Total marks', 'Status', 'Completed at'], ',', '"', '\\');

            foreach ($onlineResults as $result) {
                fputcsv($stream, [
                    $result['assessment_name'] ?? '',
                    $result['item'] ?? '',
                    $result['attempt_number'] ?? '',
                    $result['score'] ?? '',
                    $result['total_marks'] ?? '',
                    $result['status'] ?? '',
                    $result['completed_at'] ?? '',
                ], ',', '"', '\\');
            }

            if ($report->summary) {
                fputcsv($stream, [], ',', '"', '\\');
                fputcsv($stream, ['Report comment', $report->summary], ',', '"', '\\');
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
