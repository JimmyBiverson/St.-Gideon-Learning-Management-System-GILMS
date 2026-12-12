<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Academic report cards</title>
<style>
@page { size: A4 portrait; margin: 6mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #111827; background: #fff; font-family: "DejaVu Sans", sans-serif; font-size: 10pt; }
.sheet { position: relative; margin: 0 auto; max-width: 198mm; }
.sheet + .sheet { page-break-before: always; }
.ink { position: relative; z-index: 1; }
.watermark { position: absolute; z-index: 0; width: 108mm; height: 108mm; top: 89mm; left: 45mm; opacity: .073; object-fit: contain; pointer-events: none; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.mast { margin-bottom: 3mm; text-align: center; }
.mast td { vertical-align: middle; }
.mast .side { width: 22%; }
.badge { max-height: 43mm; max-width: 39mm; }
.passport { width: 34mm; height: 42mm; border: 1.5pt solid #1245BD; border-radius: 4mm; object-fit: cover; }
.placeholder { display: inline-block; box-sizing: content-box; width: 33mm; height: 23mm; padding-top: 17mm; text-align: center; font-size: 8pt; line-height: 1.2; color: #536277; background: #E9EEF8; }
.school { font-weight: bold; line-height: 1.08; font-size: 21pt; padding: 0 2mm; color: #103B9C; overflow-wrap: break-word; }
.school-two-lines span { display: block; color: #111827; font-size: 29pt; text-transform: uppercase; }
.school-two-lines strong { display: block; font-size: 23pt; text-transform: uppercase; }
.contact { font-size: 9pt; margin: 1.4mm 0; }
.motto { margin: 2mm 2mm 0; background: #111827; color: #fff; font-size: 8pt; font-weight: bold; font-style: italic; padding: 1.2mm; border-left: 4pt solid #EF233C; border-right: 4pt solid #EF233C; }
.banner { position: relative; background: #1245BD; color: #fff; text-align: center; margin: 0 4mm 3mm; padding: 2.1mm 10mm; text-transform: uppercase; }
.banner h1 { margin: 0; font-size: 16pt; line-height: 1.13; }
.banner i { position: absolute; top: 1mm; width: 4mm; height: 7mm; background: #111827; border-left: 1.4mm solid #fff; border-right: 1.4mm solid #fff; transform: skewX(-24deg); }
.banner i:first-child { left: 2mm; }
.banner i:last-child { right: 2mm; }
.stats { margin-bottom: 3mm; background: #103B9C; color: #fff; text-align: center; }
.stats td { padding: 3mm 1mm; border-right: 1pt solid #fff; }
.stats td:last-child { border: 0; }
.stats strong { display: block; font-family: "DejaVu Serif", serif; font-size: 16pt; }
.bio { margin: 0 0 3mm; border: 1pt solid #96a4ba; }
.bio td { padding: 1.7mm 2.5mm; border-right: .5pt solid #a7b3c5; overflow-wrap: break-word; }
.bio small { display: block; color: #103B9C; text-transform: uppercase; font-weight: bold; }
.muted { color: #475569; font-size: 7.5pt; }
.results { margin: 0 0 2mm; overflow-wrap: break-word; }
.results thead { display: table-header-group; background: #1245BD; color: #fff; }
.results tr { page-break-inside: avoid; }
.results th, .results td { padding: 2.1mm 1.4mm; border: .45pt solid #adb9ca; text-align: center; word-wrap: break-word; }
.results th:first-child, .results td:first-child { text-align: left; width: 25%; }
.results th.remark { width: 20%; }
.results th.init { width: 9%; }
.results tbody tr:nth-child(even) { background: rgba(233,238,248,.8); }
.box { background: #f5f8fd; border: .7pt solid #aab7cf; border-radius: 2mm; margin: 2.5mm 0; padding: 2mm 2.4mm; page-break-inside: avoid; word-wrap: break-word; }
.box strong { color: #103B9C; }
.key { font-size: 7.6pt; background: #f8fafedb; }
.key strong { display: inline-block; border-radius: 1mm; margin-right: 1mm; padding: .6mm 1.3mm; color: #fff; }
.key span { display: inline-block; margin-right: 1.6mm; white-space: nowrap; }
.remark-box { border-left: 2mm solid #1245BD; }
.remark-box strong { text-transform: uppercase; font-size: 9pt; }
.remark-box p { margin: .6mm 0 0; font-family: "DejaVu Serif", serif; }
.term-details td { padding: 2mm 2.4mm; }
.term-details td + td { border-left: .7pt solid #aab7cf; width: 38%; }
.tag { color: #103B9C; }
.signoffs { margin-top: 3mm; text-align: center; page-break-inside: avoid; }
.signoffs td { vertical-align: bottom; padding: 1mm; }
.line { border-top: .8pt solid #111827; margin-top: 2mm; padding-top: 1mm; color: #103B9C; font-size: 8.5pt; }
.signature { max-width: 35mm; max-height: 10mm; }
.stamp { box-sizing: content-box; border: .8pt dashed #64748b; border-radius: 12mm; width: 22mm; height: 14mm; margin: auto; padding-top: 8mm; font-size: 8pt; }
.qr { width: 22mm; height: 22mm; }
.footer { border-bottom: 3mm solid #1245BD; padding: 1mm 0; font-size: 7pt; page-break-inside: avoid; }
.footer p { margin: 0; }
.report-reference { color: #475569; white-space: nowrap; }
.controls { margin: 12px auto; max-width: 198mm; }
.sample { display: block; color: #b11b30; font-weight: bold; text-transform: uppercase; }
.wrap { width: 100%; }
@media screen {
   body { padding: 12px; }
   .watermark { width: 55%; height: auto; left: 22.5%; }
   .stats { border-radius: 2mm; overflow: hidden; }
}
@media screen and (max-width: 520px) {
   body { padding: 8px; font-size: 11px; }
   .mast { margin-bottom: 9px; }
   .badge { max-width: 92%; max-height: 80px; }
   .passport { width: 92%; height: auto; aspect-ratio: 4 / 5; border-radius: 8px; }
   .placeholder { box-sizing: border-box; padding: 8px 2px; font-size: 8px; }
   .school { padding: 0 3px; font-size: clamp(13px, 4vw, 19px); }
   .school-two-lines span { font-size: clamp(17px, 5.1vw, 25px); }
   .school-two-lines strong { font-size: clamp(12px, 3.8vw, 19px); }
   .contact, .motto { font-size: 7px; margin: 3px 2px; }
   .banner { padding: 7px 21px; margin-inline: 1px; }
   .banner h1 { font-size: 12px; }
   .banner i { width: 5px; height: 18px; border-width: 1px; }
   .stats td { padding: 6px 2px; font-size: 8px; }
   .stats strong { font-size: 12px; }
   .bio td, .term-details td { padding: 6px 4px; }
   .bio small, .muted { font-size: 8px; }
   .results th, .results td { padding: 5px 2px; font-size: 9px; }
   .key { font-size: 8.5px; }
   .key span { margin-right: 5px; }
   .remark-box strong { font-size: 9px; }
   .signoffs td { padding: 2px; width: auto !important; }
   .line, .signoffs small { font-size: 8px; }
   .signature { max-width: 100%; }
   .stamp { box-sizing: border-box; width: 42px; height: 42px; padding-top: 13px; font-size: 8px; }
   .qr { width: 43px; height: 43px; }
   .watermark { top: 150px; }
}
@media print { .controls { display: none; } * { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
@if(!$pdf && !request()->boolean('embed') && request()->isMethod('get'))<div class="controls"><a href="?{{ http_build_query([...request()->query(), 'pdf' => 1]) }}">Download PDF</a></div>@endif
<main class="wrap">
@foreach($cards as $card)
    @include('academic.report-card', $card)
@endforeach
</main>
</body>
</html>
