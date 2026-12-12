@php
    $papers = array_slice($assessments, 0, 4);
    $otherPapers = array_chunk(array_slice($assessments, 4), 4);
    $position = $summary['position'] ?? null;
    $term = $year ? preg_replace('/[\s·]+'.preg_quote((string) $year, '/').'$/u', '', trim($period)) : trim($period);
    $reportTitle = strcasecmp($template['title'], 'End-of-term report') === 0 && preg_match('/^Term [IVX0-9]+$/i', $term)
        ? 'End of '.$term.' report' : $template['title'].' · '.$term;
    $schoolTitle = preg_split('/\s+(?=Junior School$)/i', $template['school_name'], 2);
@endphp
<section class="sheet">
    @if($template['logo'])<img class="watermark" src="{{ $template['logo'] }}" alt="">@endif
    <div class="ink">
        <table class="mast"><colgroup><col style="width:18%"><col style="width:64%"><col style="width:18%"></colgroup><tr>
            <td class="side">@if($template['logo'])<img class="badge" src="{{ $template['logo'] }}" alt="School badge">@endif</td>
            <td>
                <div class="school{{ count($schoolTitle) > 1 ? ' school-two-lines' : '' }}"><span>{{ $schoolTitle[0] }}</span>@if(isset($schoolTitle[1]))<strong>{{ $schoolTitle[1] }}</strong>@endif</div>
                <div class="contact">{{ implode(' · ', array_filter([$template['address'] ?? null, $template['telephone'] ?? null, $template['contact_email'] ?? null])) }}</div>
                @if($template['motto'] ?? null)<div class="motto">{{ $template['motto'] }}</div>@endif
            </td>
            <td class="side">@if($photo)<img class="passport" src="{{ $photo }}" alt="Learner photo">@else<span class="passport placeholder">Learner photo</span>@endif</td>
        </tr></table>
        @if($draft)<span class="sample">{{ $reference ? 'Draft' : ($isSample ?? false ? 'Sample' : 'Draft preview') }}</span>@endif
        <div class="banner" style="background:{{ $template['accent'] }}"><i aria-hidden="true"></i><h1>{{ $reportTitle }}{{ $year ? ' · '.$year : '' }}</h1><i aria-hidden="true"></i></div>
        <table class="stats"><tr>
            <td>Total<strong>{{ isset($summary['total']) ? $summary['total'].' / '.$summary['maximum'] : '—' }}</strong></td>
            <td>Average<strong>{{ isset($summary['average']) ? number_format($summary['average'], 1).'%' : '—' }}</strong></td>
            <td>Aggregate<strong>{{ $summary['aggregate'] ?? '—' }}</strong></td>
            <td>Division<strong>{{ $summary['division'] ?? '—' }}</strong></td>
            <td>Position<strong>{{ $position ? $position.' / '.$summary['ranked'] : '—' }}</strong></td>
        </tr></table>
        <table class="bio">
            <tr><td><small>Name</small><strong>{{ $learner }}</strong></td><td><small>Class</small><strong>{{ $group ?? '—' }}</strong></td><td><small>LIN / Admission no.</small><strong>{{ $admission ?? '—' }}</strong></td></tr>
            <tr><td><small>Term</small>{{ $term }}{{ $year ? ', '.$year : '' }}</td><td><small>Sex</small>{{ $sex ?? '—' }}</td><td><small>In class</small>{{ $summary['enrolled'] ?? '—' }} @if(isset($summary['ranked']) && $summary['ranked'] !== ($summary['enrolled'] ?? null))<span class="muted">· {{ $summary['ranked'] }} ranked</span>@endif</td></tr>
        </table>
        <table class="results">
            <thead style="background:{{ $template['accent'] }}"><tr><th>Subject</th>@foreach($papers as $paper)<th>{{ $paper['code'] }}@if($paper['maximum'] != 100)<br><small>/ {{ $paper['maximum'] }}</small>@endif</th>@endforeach<th>Final</th><th>Grade</th><th class="remark">Remark</th><th class="init">Init.</th></tr></thead>
            <tbody>@foreach($results as $result)
                @php($marks = collect($result['assessments'] ?? [])->keyBy('title'))
                <tr><td>{{ $result['item'] }}</td>
                    @foreach($papers as $paper)
                        @php($mark = $marks->get($paper['code']))
                        <td>{{ $mark['score'] ?? (isset($mark['state']) ? ucfirst($mark['state']) : '—') }}</td>
                    @endforeach
                    <td><strong>{{ $result['score'] ?? '—' }}</strong></td><td><strong>{{ $result['grade'] ?? '—' }}</strong></td>
                    <td>{{ $result['remark'] ?? $result['comment'] ?? (isset($result['state']) ? ucfirst($result['state']) : '—') }}</td><td>{{ $result['teacher_initials'] ?? '—' }}</td>
                </tr>
            @endforeach</tbody>
        </table>
        @if($template['show_grade_key'] && $grades)
            <div class="box key"><strong style="background:{{ $template['accent'] }}">Grade key</strong> @foreach($grades as $band)<span><b>{{ $band['grade'] }}</b> {{ $band['minimum'] }}{{ isset($band['maximum']) ? '–'.$band['maximum'] : '+' }}</span> @endforeach</div>
        @endif
        @foreach($otherPapers as $columns)
            <p class="tag"><strong>Additional assessments</strong> · {{ $learner }} · {{ $period }}</p>
            <table class="results"><thead><tr><th>Subject</th>@foreach($columns as $paper)<th>{{ $paper['code'] }} / {{ $paper['maximum'] }}</th>@endforeach</tr></thead>
                <tbody>@foreach($results as $result)
                    @php($marks = collect($result['assessments'] ?? [])->keyBy('title'))
                    <tr><td>{{ $result['item'] }}</td>@foreach($columns as $paper)
                        @php($mark = $marks->get($paper['code']))
                        <td>{{ $mark['score'] ?? (isset($mark['state']) ? ucfirst($mark['state']) : '—') }}</td>
                    @endforeach</tr>
                @endforeach</tbody></table>
        @endforeach
        @if($template['show_teacher_comment'])<div class="box remark-box" style="border-left-color:{{ $template['accent'] }}"><strong>{{ $template['teacher_label'] ?? 'Class teacher' }}</strong><p>{{ $comments['academics'] ?? '—' }}</p></div>@endif
        @if($template['show_head_comment'])<div class="box remark-box" style="border-left-color:{{ $template['accent'] }}"><strong>{{ $template['signer_title'] ?? 'Head teacher' }}</strong><p>{{ $comments['leadership'] ?? '—' }}</p></div>@endif
        <table class="box term-details"><tr><td><strong>Next term opens</strong> {{ $nextTerm ?? 'To be announced' }}</td><td><strong>Fees balance</strong> {{ $balance === 0 ? 'Nil' : 'UGX '.number_format($balance) }}</td></tr></table>
        <table class="signoffs"><tr>
            <td><div class="line">{{ $template['teacher_label'] ?? 'Class teacher' }}{{ !empty($template['teacher_name']) ? ' · '.$template['teacher_name'] : '' }}</div></td>
            <td>@if($template['signature'])<img class="signature" src="{{ $template['signature'] }}" alt="Authorized signature">@endif<div class="line">{{ $template['signer_title'] ?: 'Head teacher' }}{{ $template['signer_name'] ? ' · '.$template['signer_name'] : '' }}</div></td>
            <td style="width:25mm"><div class="stamp">Stamp</div></td>
            @if($qr)<td style="width:25mm"><img class="qr" src="{{ $qr }}" alt="Scan to verify"><br><small>SCAN TO VERIFY</small></td>@endif
        </tr></table>
        <div class="footer" style="border-bottom-color:{{ $template['accent'] }}"><p>{{ $template['footer'] }} @if($reference)<span class="report-reference">{{ $reference }}</span>@endif</p></div>
    </div>
</section>
