<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Report verification</title></head>
<body style="font-family:system-ui,sans-serif;color:#111827;max-width:38rem;margin:3rem auto;padding:0 1rem">
<h1>Academic report verification</h1>
<p>Reference {{ $reference }}</p>
<p><strong>{{ match($status) { 'published' => 'Authentic and published', 'superseded' => 'Superseded by a newer revision', 'revoked' => 'Revoked', default => 'Unavailable' } }}</strong></p>
</body>
</html>
