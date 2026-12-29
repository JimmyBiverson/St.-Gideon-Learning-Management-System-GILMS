<?php

use App\Http\Controllers\AcademicTerminologyController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InstitutionAcademicRosterController;
use App\Http\Controllers\InstitutionAccessController;
use App\Http\Controllers\InstitutionAdmissionsController;
use App\Http\Controllers\InstructorController;
use App\Http\Controllers\JobCircularController;
use App\Http\Controllers\SchoolFinanceController;
use App\Http\Controllers\SchoolReportController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SubscribeController;
use Illuminate\Support\Facades\Route;
use Modules\Store\Http\Controllers\ProductController;

// Web Routes - Apply global web middleware
Route::middleware(['web'])->group(function () {
    Route::get('student/reports/sample/document', [\App\Http\Controllers\AcademicReportDocumentController::class, 'sample'])
        ->middleware(['auth', 'throttle:30,1'])->name('student.reports.sample-document');
    Route::get('verify/report/{token}', [\App\Http\Controllers\AcademicReportDocumentController::class, 'verify'])
        ->where('token', '[A-Za-z0-9]{48}')->middleware('throttle:30,1')->name('academic-report.verify');
    Route::get('storage/{mediaId}/{filename}', function (int $mediaId, string $filename) {
        $media = \Spatie\MediaLibrary\MediaCollections\Models\Media::query()
            ->where('disk', 'public')->where('file_name', $filename)->findOrFail($mediaId);
        $imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
        abort_unless(in_array($media->mime_type, $imageTypes, true), 404);
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        $path = $media->getPathRelativeToRoot();
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, $filename, ['Content-Type' => $media->mime_type, 'X-Content-Type-Options' => 'nosniff']);
    })->whereNumber('mediaId')->where('filename', '(?i:[^/]+\.(?:jpe?g|png|webp|gif|avif))');
    // Existing static files resolve first on installations with a public storage link.
    Route::get('storage/lessons/{filename}', function (string $filename) {
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        $path = 'lessons/'.$filename;
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, headers: [
            'Content-Security-Policy' => "default-src 'none'; sandbox",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    })->where('filename', '[0-9a-fA-F-]{36}\.[a-zA-Z0-9]{1,10}');
    Route::post('dashboard/institutions', [InstitutionAccessController::class, 'storeInstitution'])
        ->middleware('auth')->name('institutions.store');
    Route::post('dashboard/institutions/{institution}/select', [InstitutionAccessController::class, 'selectInstitution'])
        ->middleware('auth')->whereNumber('institution')->name('institutions.select');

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
            Route::get('workspace', [\App\Http\Controllers\InstitutionWorkspaceController::class, 'show'])
                ->middleware('institution.permission:institution.dashboard.view')->name('workspace');
            Route::get('/', [SchoolFinanceController::class, 'index'])
                ->middleware('institution.permission:finance.dashboard.view,institution.academics.manage,reports.access.override')
                ->name('index');
            Route::post('periods', [SchoolFinanceController::class, 'storePeriod'])
                ->middleware('institution.permission:institution.academics.manage')
                ->name('periods.store');
            Route::put('periods/{period}', [SchoolFinanceController::class, 'updatePeriod'])
                ->middleware('institution.permission:institution.academics.manage')->name('periods.update');
            Route::put('periods/{period}/marks-window', [SchoolFinanceController::class, 'marksWindow'])
                ->middleware('institution.permission:institution.academics.manage')->name('periods.marks-window');
            Route::delete('periods/{period}', [SchoolFinanceController::class, 'deletePeriod'])
                ->middleware('institution.permission:institution.academics.manage')->name('periods.delete');
            Route::put('periods/{period}/access-policy', [SchoolFinanceController::class, 'updateAccessPolicy'])
                ->middleware('institution.permission:finance.access-policy.manage')
                ->name('periods.access-policy.update');
            Route::put('periods/{period}/individual-policy', [SchoolFinanceController::class, 'updateIndividualPolicy'])
                ->middleware('institution.permission:finance.access-policy.manage')->name('periods.individual-policy.update');
            Route::put('periods/{period}/weighted-policy', [\App\Http\Controllers\WeightedAcademicController::class, 'savePolicy'])
                ->middleware('institution.permission:institution.academics.manage')->name('periods.weighted-policy');
            Route::post('weighted-marks/{assignment}', [\App\Http\Controllers\WeightedAcademicController::class, 'saveSheet'])
                ->middleware('institution.permission:reports.submit')->name('weighted-marks.save');
            Route::post('weighted-marks/{assignment}/remind-reviewers', [\App\Http\Controllers\WeightedAcademicController::class, 'remindReviewers'])
                ->middleware(['institution.permission:reports.submit', 'throttle:3,5'])->name('weighted-marks.remind-reviewers');
            Route::put('periods/{period}/grading-scale', [SchoolReportController::class, 'saveGradingScale'])
                ->middleware('institution.permission:institution.academics.manage')->name('periods.grading-scale.update');
            Route::put('grading-scale', [SchoolReportController::class, 'saveSchoolGradingScale'])
                ->middleware('institution.permission:institution.academics.manage')->name('grading-scale.update');
            Route::put('periods/{period}/comment-rules/{section}', [SchoolReportController::class, 'saveCommentRules'])
                ->name('periods.comment-rules.update');
            Route::put('reports/{report}/comments/{section}', [SchoolReportController::class, 'saveComment'])
                ->name('reports.comments.update');
            Route::post('access-grants', [SchoolFinanceController::class, 'grantTemporaryAccess'])
                ->middleware('institution.permission:reports.access.override')
                ->name('access-grants.store');
            Route::post('charges', [SchoolFinanceController::class, 'storeCharge'])
                ->middleware('institution.permission:finance.charges.manage')
                ->name('charges.store');
            Route::post('class-tuition', [SchoolFinanceController::class, 'storeClassTuition'])
                ->middleware('institution.permission:finance.charges.manage')
                ->name('class-tuition.store');
            Route::post('payments', [SchoolFinanceController::class, 'storePayment'])
                ->middleware('institution.permission:finance.payments.record')
                ->name('payments.store');
            Route::get('payments/summary', [SchoolFinanceController::class, 'paymentSummary'])
                ->middleware('institution.permission:finance.payments.record')
                ->name('payments.summary');
            Route::post('payments/{payment}/confirm', [SchoolFinanceController::class, 'confirmPayment'])
                ->middleware('institution.permission:finance.payments.verify')
                ->name('payments.confirm');
            Route::post('payments/{payment}/reverse', [SchoolFinanceController::class, 'reversePayment'])
                ->middleware('institution.permission:finance.payments.reverse')
                ->name('payments.reverse');
            Route::get('reports', [SchoolReportController::class, 'index'])
                ->middleware('institution.permission:reports.view')
                ->name('reports.index');
            Route::post('report-template', [SchoolReportController::class, 'saveTemplate'])
                ->middleware('institution.permission:institution.academics.manage')->name('reports.template.save');
            Route::match(['get', 'post'], 'report-template/preview', [\App\Http\Controllers\AcademicReportDocumentController::class, 'templatePreview'])
                ->middleware(['institution.permission:institution.academics.manage', 'throttle:30,1'])->name('reports.template.preview');
            Route::post('marksheets', [SchoolReportController::class, 'saveMarksheet'])
                ->middleware('institution.permission:reports.submit')->name('marksheets.save');
            Route::post('marksheets/review', [SchoolReportController::class, 'reviewMarksheet'])
                ->middleware('institution.permission:reports.approve')->name('marksheets.review');
            Route::post('mark-submissions', [SchoolReportController::class, 'storeMarkSubmission'])
                ->middleware('institution.permission:reports.submit')
                ->name('mark-submissions.store');
            Route::post('physical-exams', [SchoolReportController::class, 'storePhysicalExam'])
                ->middleware('institution.permission:reports.submit,institution.academics.manage')
                ->name('physical-exams.store');
            Route::put('physical-exams/{exam}', [SchoolReportController::class, 'updatePhysicalExam'])
                ->middleware('institution.permission:reports.submit,institution.academics.manage')->name('physical-exams.update');
            Route::delete('physical-exams/{exam}', [SchoolReportController::class, 'deletePhysicalExam'])
                ->middleware('institution.permission:reports.submit,institution.academics.manage')->name('physical-exams.delete');
            Route::post('mark-submissions/{submission}/submit', [SchoolReportController::class, 'submitMark'])
                ->middleware('institution.permission:reports.submit')
                ->name('mark-submissions.submit');
            Route::post('mark-submissions/{submission}/review', [SchoolReportController::class, 'reviewMark'])
                ->middleware('institution.permission:reports.approve')
                ->name('mark-submissions.review');
            Route::post('reports/compile', [SchoolReportController::class, 'compileReport'])
                ->middleware('institution.permission:reports.publish')
                ->name('reports.compile');
            Route::get('report-documents/class', [\App\Http\Controllers\AcademicReportDocumentController::class, 'bulk'])
                ->middleware('institution.permission:reports.publish')->name('report-documents.bulk');
            Route::get('reports/{report}/document', [\App\Http\Controllers\AcademicReportDocumentController::class, 'staff'])
                ->middleware('institution.permission:reports.approve,reports.publish')->name('report-documents.staff');
            Route::post('reports/publish-ready', [SchoolReportController::class, 'publishReadyReports'])
                ->middleware('institution.permission:reports.publish')
                ->name('reports.publish-ready');
            Route::post('reports', [SchoolReportController::class, 'store'])
                ->middleware('institution.permission:institution.academics.manage')
                ->name('reports.store');
            Route::post('reports/{report}/submit', [SchoolReportController::class, 'submit'])
                ->middleware('institution.permission:reports.submit,institution.academics.manage')
                ->name('reports.submit');
            Route::post('reports/{report}/approve-and-publish', [SchoolReportController::class, 'approveAndPublish'])
                ->middleware(['institution.permission:reports.approve', 'institution.permission:reports.publish'])
                ->name('reports.approve-and-publish');
            Route::post('reports/{report}/approve', [SchoolReportController::class, 'approve'])
                ->middleware('institution.permission:reports.approve')
                ->name('reports.approve');
            Route::post('reports/{report}/review', [SchoolReportController::class, 'reviewReport'])
                ->middleware('institution.permission:reports.approve')->name('reports.review');
            Route::post('reports/{report}/revision', [SchoolReportController::class, 'reviseReport'])
                ->middleware('institution.permission:reports.publish')->name('reports.revise');
            Route::post('reports/{report}/publish', [SchoolReportController::class, 'publish'])
                ->middleware('institution.permission:reports.publish')
                ->name('reports.publish');
            Route::post('access-requests/{accessRequest}/decision', [SchoolReportController::class, 'decideAccessRequest'])
                ->middleware('institution.permission:reports.access.override')
                ->name('access-requests.decision');
        });

    Route::prefix('dashboard/school-academics/rosters')
        ->name('school-academics.rosters.')
        ->middleware('auth')
        ->controller(InstitutionAcademicRosterController::class)
        ->group(function () {
            Route::get('/', 'index')
                ->middleware('institution.permission:institution.students.manage,institution.academics.manage')
                ->name('index');
            Route::post('groups', 'storeGroup')
                ->middleware('institution.permission:institution.academics.manage')
                ->name('groups.store');
            Route::patch('groups/{group}/deactivate', 'deactivateGroup')
                ->middleware('institution.permission:institution.academics.manage')
                ->name('groups.deactivate');
            Route::patch('groups/{group}/primary-stage', 'setPrimaryStage')
                ->middleware('institution.permission:institution.academics.manage')
                ->name('groups.primary-stage');
            Route::post('enrollments', 'storeEnrollment')
                ->middleware('institution.permission:institution.students.manage')
                ->name('enrollments.store');
            Route::post('guardians', 'linkGuardian')
                ->middleware('institution.permission:institution.students.manage')->name('guardians.link');
            Route::post('teaching-assignments', 'storeTeachingAssignment')
                ->middleware('institution.permission:institution.academics.manage')
                ->name('teaching-assignments.store');
            Route::patch('teaching-assignments/{assignment}/subject', 'linkSubject')
                ->middleware('institution.permission:institution.academics.manage')->name('teaching-assignments.subject');
            Route::patch('teaching-assignments/{assignment}/deactivate', 'deactivateTeachingAssignment')
                ->middleware('institution.permission:institution.academics.manage')
                ->name('teaching-assignments.deactivate');
        });

    Route::prefix('dashboard/school-admissions')
        ->name('school-admissions.')
        ->middleware(['auth', 'institution.permission:institution.admissions.manage'])
        ->controller(InstitutionAdmissionsController::class)
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::put('profile', 'updateProfile')->name('profile.update');
            Route::put('applications/{application}', 'updateApplication')->name('applications.update');
        });

    Route::get('admissions', [InstitutionAdmissionsController::class, 'directory'])
        ->name('admissions.index');
    Route::get('admissions/{institution:slug}', [InstitutionAdmissionsController::class, 'showPublic'])
        ->name('admissions.show');
    Route::post('admissions/{institution:slug}', [InstitutionAdmissionsController::class, 'submitPublic'])
        ->middleware('throttle:10,1')
        ->name('admissions.submit');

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
