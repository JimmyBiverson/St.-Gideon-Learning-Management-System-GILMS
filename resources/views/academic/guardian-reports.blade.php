<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Linked learner reports</title></head>
<body style="font-family:system-ui,sans-serif;color:#111827;max-width:42rem;margin:2rem auto;padding:0 1rem">
<a href="/student/reports">Student portal</a>
<h1>Linked learner reports</h1>
<p>Published report cards are available when the school clears the learner’s results.</p>
<ul>
@forelse($reports as $report)
    <li><a href="{{ route('student.reports.document', $report) }}">{{ $report->student->name }} · {{ $report->period_name_snapshot }}</a></li>
@empty
    <li>No published reports are available for your linked learners.</li>
@endforelse
</ul>
{{ $reports->links() }}
</body>
</html>
