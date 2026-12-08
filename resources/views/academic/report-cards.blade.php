<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Academic report cards</title>
<style>
@page { size: A4 portrait; margin: 10mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #111827; background: #fff; font-family: "DejaVu Sans", sans-serif; font-size: 9pt; }
.sheet { position: relative; margin: 0 auto; max-width: 190mm; }
.sheet + .sheet { page-break-before: always; }
.ink { position: relative; z-index: 1; }
.watermark { position: absolute; z-index: 0; width: 100mm; height: 100mm; top: 84mm; left: 45mm; opacity: .065; object-fit: contain; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.mast { margin-bottom: 3mm; text-align: center; }
.mast td { vertical-align: middle; }
.mast .side { width: 18%; }
.badge { max-height: 27mm; max-width: 27mm; }
.passport { width: 23mm; height: 28mm; padding: 1mm; border: 1.5pt solid #1245BD; border-radius: 3mm; object-fit: contain; }
.placeholder { display: inline-block; text-align: center; font-size: 7pt; line-height: 1.4; padding-top: 9mm; color: #536277; background: #E9EEF8; }
.school { font-weight: bold; line-height: 1.12; font-size: 18pt; padding: 0 2mm; color: #103B9C; }
.contact { font-size: 8pt; margin: 1mm 0; }
.motto { margin: 2mm 2mm 0; background: #111827; color: #fff; font-size: 8pt; font-weight: bold; font-style: italic; padding: 1mm; border-left: 3pt solid #EF233C; border-right: 3pt solid #EF233C; }
.banner { background: #1245BD; color: #fff; text-align: center; font-size: 14pt; font-weight: bold; margin: 0 0 2mm; padding: 2mm; text-transform: uppercase; }
.stats { margin-bottom: 2mm; background: #103B9C; color: #fff; text-align: center; }
.stats td { padding: 1.8mm 1mm; border-right: 1pt solid #fff; }
.stats td:last-child { border: 0; }
.stats strong { display: block; font-size: 14pt; }
.bio { margin: 0 0 3mm; border: 1pt solid #96a4ba; }
.bio td { padding: 1.5mm 2mm; border-right: .5pt solid #a7b3c5; }
.bio small { display: block; color: #103B9C; text-transform: uppercase; font-weight: bold; }
.muted { color: #475569; font-size: 7.5pt; }
.results { margin: 0 0 2mm; overflow-wrap: break-word; }
.results thead { display: table-header-group; background: #1245BD; color: #fff; }
.results tr { page-break-inside: avoid; }
.results th, .results td { padding: 1.5mm 1.3mm; border: .45pt solid #adb9ca; text-align: center; word-wrap: break-word; }
.results th:first-child, .results td:first-child { text-align: left; width: 25%; }
.results th.remark { width: 20%; }
.results th.init { width: 9%; }
.results tbody tr:nth-child(even) { background: rgba(233,238,248,.8); }
.box { background: #f7f9fc; border: .7pt solid #aab7cf; margin: 2mm 0; padding: 1.6mm 2mm; page-break-inside: avoid; word-wrap: break-word; }
.box strong { color: #103B9C; }
.key { font-size: 7.5pt; }
.tag { color: #103B9C; }
.signoffs { margin-top: 3mm; text-align: center; page-break-inside: avoid; }
.signoffs td { vertical-align: bottom; padding: 1mm; }
.line { border-top: .8pt solid #111827; margin-top: 2mm; padding-top: 1mm; }
.signature { max-width: 35mm; max-height: 10mm; }
.stamp { border: .8pt dashed #64748b; border-radius: 12mm; width: 21mm; height: 18mm; margin: auto; padding-top: 6mm; font-size: 8pt; }
.qr { width: 22mm; height: 22mm; }
.footer { border-bottom: 2mm solid #1245BD; padding: 1mm 0; font-size: 7pt; page-break-inside: avoid; }
.footer p { margin: 0; }
.controls { margin: 12px auto; max-width: 190mm; }
.sample { display: block; color: #b11b30; font-weight: bold; text-transform: uppercase; }
.wrap { width: 100%; }
@media screen { body { padding: 12px; } .wrap { overflow-x: auto; } .sheet { min-width: 490px; } }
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
