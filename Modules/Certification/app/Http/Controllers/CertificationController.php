<?php

namespace Modules\Certification\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

class CertificationController extends Controller
{
    /**
     * Display the certificate download page for a specific course.
     */
    public function show(int $courseId): RedirectResponse
    {
        return redirect()->route('student.course.show', ['id' => $courseId, 'tab' => 'certificate']);
    }
}
