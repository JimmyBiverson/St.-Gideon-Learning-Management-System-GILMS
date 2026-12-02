<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\InstitutionRoleAccess;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class EnsureInstitutionPermission
{
    public function __construct(private InstitutionRoleAccess $access) {}

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();
        if (! $user instanceof User) {
            return redirect()->route('login.index');
        }

        foreach (['institution_memberships', 'institution_role_assignments', 'platform_role_assignments'] as $table) {
            if (Schema::hasTable($table)) {
                continue;
            }

            abort(503, 'Institution access controls are unavailable until the database migration has been applied.');
        }

        foreach ($permissions as $permission) {
            if ($this->access->hasPermission($user, $permission, request: $request)) {
                return $next($request);
            }
        }

        abort(403, 'You do not have permission to access this institution workspace.');
    }
}
