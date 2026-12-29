<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Mail\MailManager;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

function isDBConnected(): bool
{
    try {
        DB::connection()->getPdo();

        return true;
    } catch (Exception $e) {
        return false;
    }
}

/**
 * Whether the installer has finished.
 *
 * Single source of truth for install state. Four places used to re-implement
 * this and they disagreed: the installer routes tested
 * `! exists('installed') || ! env('MENTOR_INSTALLED')` — true when *either*
 * marker was missing, so it forced file sessions on nearly every install —
 * while the middleware tested the correct `||`. Middleware that disagree about
 * whether the app is installed redirect in opposite directions, and opposing
 * redirects on `/` and `/install/step-1` are exactly what a browser reports as
 * ERR_TOO_MANY_REDIRECTS.
 *
 * `MENTOR_INSTALLED` is compared as a boolean rather than tested for
 * truthiness, because the string "false" is truthy in PHP and would mark a
 * site installed that the installer never completed.
 */
function applicationInstalled(): bool
{
    if (filter_var(env('MENTOR_INSTALLED'), FILTER_VALIDATE_BOOLEAN)) {
        return true;
    }

    try {
        return Storage::disk('public')->exists('installed');
    } catch (Throwable) {
        // An unreadable or misconfigured disk is not proof that the site is
        // uninstalled. Reporting "not installed" only ever shows the
        // installer, which is the recoverable direction; reporting "installed"
        // would hide a site that genuinely has nothing to run against.
        return false;
    }
}

function isInstallerRequest(Request $request): bool
{
    return $request->is('install', 'install/*');
}

/**
 * Decide whether redirecting the visitor back to the page they came from is
 * safe, or whether it risks bouncing them straight back into the failure.
 *
 * `back()` resolves, in order: the Referer header, then the session's previous
 * URL, then `/`. That last fallback is the trap. On a GET with no Referer it
 * sends the browser to the home page — very often the page that just failed —
 * and the pair repeats until the browser gives up with
 * ERR_TOO_MANY_REDIRECTS, which hides the error that actually needed fixing.
 *
 * So `back()` is allowed only when it provably lands somewhere else:
 * non-GET requests (a failed form submission belongs on its own form), and
 * GET requests whose Referer is a same-origin page other than this one.
 */
function canReturnToPreviousPage(Request $request): bool
{
    if (! $request->isMethod('GET') && ! $request->isMethod('HEAD')) {
        return true;
    }

    $referer = $request->headers->get('referer');

    if (! is_string($referer) || $referer === '') {
        return false;
    }

    $parts = parse_url($referer);

    // A Referer without a host, or one pointing at another origin, is never a
    // safe place to bounce an error message to. `getHost()` only honours
    // X-Forwarded-Host from proxies we actually trust, so an untrusted client
    // cannot use this to steer the redirect elsewhere.
    if (! isset($parts['host']) || strcasecmp($parts['host'], $request->getHost()) !== 0) {
        return false;
    }

    $refererPath = $parts['path'] ?? '/';

    return rtrim($refererPath, '/') !== rtrim('/'.$request->path(), '/');
}

/**
 * The landing page that actually belongs to this user.
 *
 * The `guest` middleware used to send every authenticated visitor to the
 * `dashboard` route, which is an admin/instructor route. A student following
 * that redirect was bounced by the role check straight back to the page they
 * came from, and the pair repeated until the browser gave up with
 * ERR_TOO_MANY_REDIRECTS. Sending each role to its own home fixes the loop and
 * removes a pointless "you do not have permission" error at the same time.
 *
 * Every candidate is checked with Route::has() because these route groups live
 * in optional module route files, and a module can be disabled.
 */
function roleLandingUrl(?object $user = null): string
{
    $user ??= Auth::user();

    if ($user instanceof \Illuminate\Contracts\Auth\MustVerifyEmail && ! $user->hasVerifiedEmail()) {
        return route('verify-email.index');
    }

    if ($user && isset($user->role)) {
        if ($user instanceof \App\Models\User && $user->role !== 'admin') {
            $permissions = app(\App\Services\InstitutionRoleAccess::class)->permissionsFor($user, request: request());
            if ($user->role === 'instructor' && in_array('reports.submit', $permissions, true)
                && in_array('reports.view', $permissions, true) && ! in_array('finance.dashboard.view', $permissions, true)
                && Route::has('dashboard')) {
                return route('dashboard');
            }
            foreach ([
                'finance.dashboard.view' => 'school-academics.index',
                'institution.students.manage' => 'school-academics.rosters.index',
                'reports.view' => 'school-academics.reports.index',
                'institution.academics.manage' => 'school-academics.rosters.index',
                'reports.access.override' => 'school-academics.index',
                'institution.roles.manage' => 'institution-access.index',
                'institution.dashboard.view' => 'school-academics.workspace',
            ] as $permission => $workspace) {
                if (in_array($permission, $permissions, true) && Route::has($workspace)) {
                    return route($workspace);
                }
            }
        }
        if ($user->role === 'student' && Route::has('student.index')) {
            return route('student.index', ['tab' => 'courses']);
        }

        if (in_array($user->role, ['admin', 'instructor'], true) && Route::has('dashboard')) {
            return route('dashboard');
        }
    }

    // No user, or an unknown role: the public home page is the one destination
    // that is never behind auth, guest, role or verification middleware, so it
    // cannot bounce.
    return Route::has('home') ? route('home') : '/';
}

/**
 * Claim the single hop that is allowed between the application and the
 * installer, and report whether the caller is the one taking it.
 *
 * The installer is the only screen that can repair an unreachable database, so
 * redirecting there is right. Doing it unconditionally is not: the installer
 * can fail for reasons entirely of its own — no APP_KEY yet, sessions on a
 * database that is not there yet — and the exception handler would redirect
 * again. Bounded to one attempt, the second failure simply renders the real
 * error, which is something an admin can act on.
 *
 * Returns true only for the request that actually performs the redirect. When
 * no session is available the claim cannot be recorded, so no redirect is
 * performed at all: an untrackable redirect is an unbounded one.
 */
function claimInstallerRedirect(Request $request): bool
{
    if (! $request->hasSession()) {
        return false;
    }

    $session = $request->session();

    if ($session->get('installer_redirect_attempted')) {
        return false;
    }

    $session->put('installer_redirect_attempted', true);

    return true;
}

function setSmtpConfig(array $settings): void
{
    if ($settings === []) {
        return;
    }

    $encryption = $settings['mail_encryption'] ?? null;
    config([
        'mail.default' => $settings['mail_mailer'] ?? config('mail.default'),
        'mail.mailers.smtp.host' => $settings['mail_host'] ?? config('mail.mailers.smtp.host'),
        'mail.mailers.smtp.port' => (int) ($settings['mail_port'] ?? config('mail.mailers.smtp.port')),
        'mail.mailers.smtp.username' => $settings['mail_username'] ?? config('mail.mailers.smtp.username'),
        'mail.mailers.smtp.password' => $settings['mail_password'] ?? config('mail.mailers.smtp.password'),
        'mail.mailers.smtp.timeout' => config('mail.mailers.smtp.timeout') ?? 8,
        'mail.from.address' => $settings['mail_from_address'] ?? config('mail.from.address'),
        'mail.from.name' => $settings['mail_from_name'] ?? config('mail.from.name'),
    ]);

    if (filled($settings['mail_host'] ?? null)) {
        config(['mail.mailers.smtp.url' => null]);
    }

    if ($encryption === 'tls' || $encryption === 'ssl') {
        config([
            'mail.mailers.smtp.scheme' => $encryption === 'ssl' ? 'smtps' : 'smtp',
            'mail.mailers.smtp.require_tls' => true,
        ]);
    }
}

function testSmtpConnection(array $config, ?string $recipient = null): void
{
    // Basic validation
    if (empty($config['mail_from_address']) || ! filter_var($config['mail_from_address'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('A valid from email address is required');
    }

    // Set mail config temporarily
    $previousConfig = config('mail');

    try {
        setSmtpConfig($config);
        $recipient ??= $config['mail_from_address'];
        (new MailManager(app()))->mailer()->raw(
            'GILMS sent this message to test notification email delivery. Check which folder received it.',
            fn ($message) => $message->to($recipient)->subject('GILMS notification delivery test'),
        );
    } finally {
        config(['mail' => $previousConfig]);
    }
}

function setPaypalConfig(array $config, string $mode = 'sandbox')
{
    config(['paypal.mode' => $mode]); // Can only be 'sandbox' Or 'live'. If empty or invalid, 'live' will be used.
    config(['paypal.sandbox.client_id' => $config['sandbox_client_id']]);
    config(['paypal.sandbox.client_secret' => $config['sandbox_secret_key']]);
    config(['paypal.live.client_id' => $config['production_client_id']]);
    config(['paypal.live.client_secret' => $config['production_secret_key']]);

    $config = [
        'mode' => $mode, // Can only be 'sandbox' Or 'live'. If empty or invalid, 'live' will be used.
        'sandbox' => [
            'client_id' => $config['sandbox_client_id'],
            'client_secret' => $config['sandbox_secret_key'],
            'app_id' => 'APP-80W284485P519543T',
        ],
        'live' => [
            'client_id' => $config['production_client_id'],
            'client_secret' => $config['production_secret_key'],
            'app_id' => '',
        ],
        'payment_action' => 'Sale', // Can only be 'Sale', 'Authorization' or 'Order'
        'currency' => 'USD',
        'notify_url' => '', // Change this accordingly for your application.
        'locale' => 'en_US', // force gateway language  i.e. it_IT, es_ES, en_US ... (for express checkout only)
        'validate_ssl' => true, // Validate SSL when creating api client.
    ];

    return $config;
}

function apiResponse(array $data = [], array $flash = [], int $status = 200)
{
    return response()->json([
        'data' => $data,
        'flash' => $flash,
    ], $status);
}
