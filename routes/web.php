<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\InstitutionAccessController;
use App\Http\Controllers\InstructorController;
use App\Http\Controllers\JobCircularController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SubscribeController;
use App\Http\Controllers\AcademicTerminologyController;
use App\Http\Controllers\SchoolFinanceController;
use App\Http\Controllers\SchoolReportController;
use Illuminate\Support\Facades\Route;
use Modules\Store\Http\Controllers\ProductController;

// Web Routes - Apply global web middleware
Route::middleware(['web'])->group(function () {
    // Public routes (web.php)
    Route::get('/', [HomeController::class, 'index'])->name('home')->middleware('customize');
    Route::get('sitemap.xml', SitemapController::class)->name('sitemap');
    Route::get('demo/{slug}', [HomeController::class, 'demo'])->name('home.demo')->middleware('customize');
    Route::get('job-circulars/{job_circular:uuid}', [JobCircularController::class, 'show'])->name('job-circulars.show');

    Route::get('instructors/{instructor}', [InstructorController::class, 'show'])->name('instructors.show');
    Route::post('subscribes', [SubscribeController::class, 'store'])->name('subscribes.store');

    // Store shop (bare `/products` or `/products/{category}`) has to live
    // here, ahead of the `/{slug}` catch-all below — module routes are
    // registered after this file loads, so a single-segment module route
    // would otherwise be shadowed by the catch-all.
    Route::get('products/{category?}', [ProductController::class, 'shop'])->name('products.shop');

    Route::prefix('dashboard/school-academics')
        ->name('school-academics.')
        ->middleware('auth')
        ->group(function () {
            Route::get('/', [SchoolFinanceController::class, 'index'])
                ->middleware('institution.permission:finance.dashboard.view')
                ->name('index');
            Route::post('periods', [SchoolFinanceController::class, 'storePeriod'])
                ->middleware('institution.permission:institution.academics.manage')
                ->name('periods.store');
            Route::post('charges', [SchoolFinanceController::class, 'storeCharge'])
                ->middleware('institution.permission:finance.charges.manage')
                ->name('charges.store');
            Route::post('payments', [SchoolFinanceController::class, 'storePayment'])
                ->middleware('institution.permission:finance.payments.record')
                ->name('payments.store');
            Route::post('payments/{payment}/confirm', [SchoolFinanceController::class, 'confirmPayment'])
                ->middleware('institution.permission:finance.payments.verify')
                ->name('payments.confirm');
            Route::post('payments/{payment}/reverse', [SchoolFinanceController::class, 'reversePayment'])
                ->middleware('institution.permission:finance.payments.reverse')
                ->name('payments.reverse');
            Route::post('reports', [SchoolReportController::class, 'store'])
                ->middleware('institution.permission:reports.submit')
                ->name('reports.store');
            Route::post('reports/{report}/submit', [SchoolReportController::class, 'submit'])
                ->middleware('institution.permission:reports.submit')
                ->name('reports.submit');
            Route::post('reports/{report}/approve', [SchoolReportController::class, 'approve'])
                ->middleware('institution.permission:reports.approve')
                ->name('reports.approve');
            Route::post('reports/{report}/publish', [SchoolReportController::class, 'publish'])
                ->middleware('institution.permission:reports.publish')
                ->name('reports.publish');
            Route::post('access-requests/{accessRequest}/decision', [SchoolReportController::class, 'decideAccessRequest'])
                ->middleware('institution.permission:reports.access.override')
                ->name('access-requests.decision');
        });

    // Auth routes
    if (file_exists(base_path('routes/auth.php'))) {
        require base_path('routes/auth.php');
    }

    // Admin routes (authenticated, admin role only)
    Route::middleware(['auth', 'role:admin'])->group(function () {
        if (file_exists(base_path('routes/admin.php'))) {
            require base_path('routes/admin.php');
        }

        if (file_exists(base_path('routes/plugin.php'))) {
            require base_path('routes/plugin.php');
        }
    });

    Route::middleware(['auth', 'institution.permission:institution.roles.manage'])
        ->prefix('dashboard/institution-access')
        ->name('institution-access.')
        ->controller(InstitutionAccessController::class)
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::post('roles', 'storeRole')->name('roles.store');
            Route::put('users/{user}/roles', 'syncUserRoles')->name('users.roles.update');
        });

    Route::put(
        'dashboard/settings/academic-terminology',
        [AcademicTerminologyController::class, 'update'],
    )->middleware(['auth', 'institution.permission:institution.settings.manage'])
        ->name('academic-terminology.update');

    // Instructor routes (authenticated, verified, admin or instructor)
    Route::middleware(['auth', 'verified', 'role:admin,instructor'])->group(function () {
        if (file_exists(base_path('routes/instructor.php'))) {
            require base_path('routes/instructor.php');
        }
    });

    // Student routes (authenticated, student, instructor, or admin)
    Route::middleware(['auth', 'role:student,instructor,admin'])->group(function () {
        if (file_exists(base_path('routes/student.php'))) {
            require base_path('routes/student.php');
        }
    });

    // Catch-all route for inner pages
    Route::get('/{slug}', [HomeController::class, 'inner_page'])->name('inner.page');
});

// RcMUNJqEwWrcF29j
