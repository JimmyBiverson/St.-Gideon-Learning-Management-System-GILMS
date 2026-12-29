<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use App\Services\TeacherMarksDashboard;
use App\Services\TuitionDashboard;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardService $dashboardService,
    ) {}

    public function index(TuitionDashboard $tuition, TeacherMarksDashboard $marks)
    {
        $user = Auth::user();
        $currentYear = Carbon::now()->year;
        $data = $this->dashboardService->getDashboard($user, $currentYear);

        if ($user->role === 'admin') {
            $data['tuition'] = $tuition->summary($user);
        }

        if ($user->role === 'instructor') {
            $data['teacherMarks'] = $marks->summary($user, request());
        }

        return Inertia::render('dashboard/index', $data);
    }
}
