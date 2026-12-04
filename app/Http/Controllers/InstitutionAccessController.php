<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInstitutionRoleRequest;
use App\Http\Requests\SyncInstitutionRolesRequest;
use App\Models\Institution;
use App\Models\InstitutionAuditLog;
use App\Models\InstitutionMembership;
use App\Models\InstitutionRole;
use App\Models\User;
use App\Services\InstitutionRoleAccess;
use App\Services\InstitutionRoleCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InstitutionAccessController extends Controller
{
    public function storeInstitution(Request $request, InstitutionRoleCatalog $catalog): RedirectResponse
    {
        $actor = $this->authenticatedUser($request);
        abort_unless($actor->role === 'admin', 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'academic_level' => ['required', 'in:primary,secondary,tertiary'],
        ]);
        $institution = DB::transaction(function () use ($data, $actor, $catalog): Institution {
            $institution = Institution::create($data + ['slug' => Str::slug($data['name']).'-'.Str::lower((string) Str::ulid()), 'status' => 'active']);
            $institution->memberships()->create(['user_id' => $actor->id, 'status' => 'active', 'is_default' => false]);
            $role = $catalog->provision($institution)->firstWhere('key', 'institution_administrator');
            $actor->institutionRoleAssignments()->create(['institution_id' => $institution->id, 'role_id' => $role->id, 'assigned_by' => $actor->id, 'is_active' => true]);

            return $institution;
        });

        $request->session()->put('active_institution_id', $institution->id);

        return redirect()->route('institution-access.index')->with('success', 'School created and selected.');
    }

    public function selectInstitution(Request $request, int $institution): RedirectResponse
    {
        $authorized = $request->user()->institutionMemberships()
            ->where('institution_id', $institution)
            ->where('status', 'active')
            ->whereHas('institution', fn ($query) => $query->where('status', 'active'))
            ->exists();
        abort_unless($authorized, 403);

        $request->session()->put('active_institution_id', $institution);

        return redirect()->to(roleLandingUrl($request->user()));
    }

    public function index(
        Request $request,
        InstitutionRoleAccess $access,
        InstitutionRoleCatalog $catalog,
    ): Response {
        $actor = $this->authenticatedUser($request);
        $membership = $access->currentMembership($actor, $request);
        abort_unless($membership?->institution, 403, 'An active institution membership is required.');

        $institution = $membership->institution;
        $roles = $catalog->provision($institution);
        $memberSearch = trim((string) $request->query('member_search', ''));
        $users = $institution->memberships()
            ->where('status', 'active')
            ->whereHas('user', fn ($query) => $query->when($memberSearch !== '', function ($query) use ($memberSearch): void {
                $query->where(function ($query) use ($memberSearch): void {
                    $query->where('name', 'like', "%{$memberSearch}%")
                        ->orWhere('email', 'like', "%{$memberSearch}%");
                });
            }))
            ->with([
                'user.institutionRoleAssignments' => fn ($query) => $query
                    ->where('institution_id', $institution->id)
                    ->where('is_active', true)
                    ->with('role'),
            ])
            ->orderBy('user_id')
            ->paginate(50)
            ->withQueryString();
        $users->setCollection($users->getCollection()
            ->map(function (InstitutionMembership $member): ?array {
                if (! $member->user) {
                    return null;
                }

                return [
                    'id' => $member->user->id,
                    'name' => $member->user->name,
                    'email' => $member->user->email,
                    'legacy_role' => $member->user->role,
                    'roles' => $member->user->institutionRoleAssignments
                        ->map(fn ($assignment): ?array => $assignment->role
                            ? ['id' => $assignment->role->id, 'key' => $assignment->role->key, 'name' => $assignment->role->name]
                            : null)
                        ->filter()
                        ->values(),
                ];
            })
            ->filter()
            ->values());

        return Inertia::render('dashboard/institution-access/index', [
            'institution' => [
                'id' => $institution->id,
                'name' => $institution->name,
                'academic_level' => $institution->academic_level,
            ],
            'users' => $users,
            'membersCount' => $institution->memberships()->where('status', 'active')->count(),
            'memberSearch' => $memberSearch,
            'roles' => $roles->map(fn (InstitutionRole $role): array => [
                'id' => $role->id,
                'key' => $role->key,
                'name' => $role->name,
                'category' => $role->category,
                'description' => $role->description,
                'permissions' => $role->permissions,
                'available_levels' => $role->available_levels,
                'is_system' => $role->is_system,
            ])->values(),
            'permission_catalog' => $catalog->permissions(),
            'assignable_permissions' => $access->permissionsFor($actor, $institution),
        ]);
    }

    public function storeRole(
        StoreInstitutionRoleRequest $request,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $actor = $this->authenticatedUser($request);
        $institution = $this->currentInstitution($request, $access);
        $data = $request->validated();
        $permissions = array_values($data['permissions']);
        $this->ensurePermissionsAreAssignable($actor, $institution, $permissions, $access);

        $key = 'custom_'.Str::slug($data['name'], '_');
        if ($institution->roles()->where('key', $key)->exists()) {
            throw ValidationException::withMessages(['name' => 'A role with this name already exists.']);
        }

        DB::transaction(function () use ($data, $institution, $key, $permissions, $actor): void {
            $role = $institution->roles()->create([
                'key' => $key,
                'name' => $data['name'],
                'category' => $data['category'],
                'description' => $data['description'] ?? null,
                'permissions' => $permissions,
                'available_levels' => empty($data['available_levels']) ? null : array_values($data['available_levels']),
                'is_system' => false,
                'created_by' => $actor->id,
            ]);

            InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'actor_user_id' => $actor->id,
                'action' => 'institution_role.created',
                'details' => ['role_key' => $role->key, 'permissions' => $permissions],
            ]);
        });

        return back()->with('success', 'Custom role created successfully.');
    }

    public function syncUserRoles(
        SyncInstitutionRolesRequest $request,
        User $user,
        InstitutionRoleAccess $access,
    ): RedirectResponse {
        $actor = $this->authenticatedUser($request);
        $institution = $this->currentInstitution($request, $access);
        abort_unless(
            InstitutionMembership::query()
                ->where('institution_id', $institution->id)
                ->where('user_id', $user->id)
                ->where('status', 'active')
                ->exists(),
            404,
        );

        $roleIds = array_values(array_unique($request->validated('role_ids')));
        $roles = $institution->roles()->whereIn('id', $roleIds)->get();
        if ($roles->count() !== count($roleIds)) {
            throw ValidationException::withMessages(['role_ids' => 'One or more selected roles are not available in this institution.']);
        }

        foreach ($roles as $role) {
            if (is_array($role->available_levels)
                && ($institution->academic_level === null
                    || ! in_array($institution->academic_level, $role->available_levels, true))) {
                throw ValidationException::withMessages(['role_ids' => 'Select an institution level before assigning level-specific roles.']);
            }

            $this->ensurePermissionsAreAssignable($actor, $institution, $role->permissions ?? [], $access);
        }

        DB::transaction(function () use ($institution, $user, $roles, $roleIds, $actor, $access): void {
            Institution::query()->whereKey($institution->id)->lockForUpdate()->firstOrFail();
            $assignments = $user->institutionRoleAssignments()
                ->where('institution_id', $institution->id)
                ->with('role')
                ->get();
            $before = $assignments->where('is_active', true)->pluck('role.key')->filter()->values()->all();

            $user->institutionRoleAssignments()
                ->where('institution_id', $institution->id)
                ->whereNotIn('role_id', $roleIds ?: [0])
                ->update(['is_active' => false]);

            foreach ($roles as $role) {
                $user->institutionRoleAssignments()->updateOrCreate(
                    ['institution_id' => $institution->id, 'role_id' => $role->id],
                    ['assigned_by' => $actor->id, 'is_active' => true],
                );
            }

            $hasInstitutionAdministrator = $institution->memberships()
                ->where('status', 'active')
                ->with('user')
                ->get()
                ->contains(fn (InstitutionMembership $membership): bool => $membership->user
                    && $access->hasPermission($membership->user, 'institution.roles.manage', $institution));

            if (! $hasInstitutionAdministrator) {
                throw ValidationException::withMessages(['role_ids' => 'At least one institution administrator must retain role-management access.']);
            }

            InstitutionAuditLog::create([
                'institution_id' => $institution->id,
                'actor_user_id' => $actor->id,
                'subject_user_id' => $user->id,
                'action' => 'institution_user.roles_updated',
                'details' => [
                    'before' => $before,
                    'after' => $roles->pluck('key')->values()->all(),
                ],
            ]);
        });

        return back()->with('success', 'Institution roles updated successfully.');
    }

    private function currentInstitution(Request $request, InstitutionRoleAccess $access): Institution
    {
        $membership = $access->currentMembership($this->authenticatedUser($request), $request);
        abort_unless($membership?->institution, 403, 'An active institution membership is required.');

        return $membership->institution;
    }

    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        return $user;
    }

    /**
     * @param  list<string>  $permissions
     */
    private function ensurePermissionsAreAssignable(
        User $actor,
        Institution $institution,
        array $permissions,
        InstitutionRoleAccess $access,
    ): void {
        $assignablePermissions = $access->permissionsFor($actor, $institution);
        if (array_diff($permissions, $assignablePermissions) !== []) {
            abort(403, 'You cannot grant permissions that you do not hold.');
        }
    }
}
