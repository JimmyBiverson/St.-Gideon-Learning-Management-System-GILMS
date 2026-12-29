<?php

namespace App\Services;

use App\Models\Institution;
use App\Models\InstitutionTeachingAssignment;
use App\Models\InstitutionMembership;
use App\Models\PlatformRoleAssignment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class InstitutionRoleAccess
{
    public function __construct(private InstitutionRoleCatalog $catalog) {}

    public function currentMembership(User $user, ?Request $request = null): ?InstitutionMembership
    {
        if (! Schema::hasTable('institution_memberships')) {
            return null;
        }

        $memberships = $user->institutionMemberships()
            ->where('status', 'active')
            ->whereHas('institution', fn ($query) => $query->where('status', 'active'))
            ->with('institution')
            ->get();

        if ($request?->hasSession() && $request->session()->has('active_institution_id')) {
            $selectedInstitutionId = $request->session()->get('active_institution_id');
            $selectedMembership = is_numeric($selectedInstitutionId)
                ? $memberships->first(
                    fn (InstitutionMembership $membership): bool => $membership->institution_id === (int) $selectedInstitutionId,
                )
                : null;

            if ($selectedMembership) {
                return $selectedMembership;
            }

            $request->session()->forget('active_institution_id');
        }

        $defaultMemberships = $memberships->where('is_default', true);
        if ($defaultMemberships->count() === 1) {
            return $defaultMemberships->first();
        }

        return $memberships->count() === 1 ? $memberships->first() : null;
    }

    public function hasPermission(
        User $user,
        string $permission,
        ?Institution $institution = null,
        ?Request $request = null,
    ): bool {
        return in_array($permission, $this->permissionsFor($user, $institution, $request), true);
    }

    /**
     * @return list<string>
     */
    public function permissionsFor(
        User $user,
        ?Institution $institution = null,
        ?Request $request = null,
    ): array {
        $permissions = array_keys($this->catalog->permissions());

        if (! Schema::hasTable('institution_role_assignments') || ! Schema::hasTable('platform_role_assignments')) {
            return [];
        }

        if (PlatformRoleAssignment::query()
            ->where('user_id', $user->id)
            ->where('role_key', 'super_administrator')
            ->where('is_active', true)
            ->exists()) {
            return $permissions;
        }

        $membership = $institution
            ? $user->institutionMemberships()
                ->where('institution_id', $institution->id)
                ->where('status', 'active')
                ->whereHas('institution', fn ($query) => $query->where('status', 'active'))
                ->with('institution')
                ->first()
            : $this->currentMembership($user, $request);

        if (! $membership?->institution || $membership->institution->status !== 'active') {
            return [];
        }

        // Schools without a designated leader keep their legacy approval path during setup.
        $leaderKey = match ($membership->institution->academic_level) {
            'primary' => 'headteacher',
            'secondary' => 'principal',
            'tertiary' => 'vice_chancellor',
            default => null,
        };
        $leaders = $leaderKey ? $membership->institution->roles()->where('key', $leaderKey)
            ->whereHas('assignments', fn ($query) => $query->where('institution_id', $membership->institution_id)
                ->where('is_active', true)->whereHas('user', fn ($users) => $users->active()
                    ->whereHas('institutionMemberships', fn ($members) => $members
                        ->where('institution_id', $membership->institution_id)->where('status', 'active'))))
            ->exists() : false;
        $leadershipOnly = $leaders && ! $user->institutionRoleAssignments()
            ->where('institution_id', $membership->institution_id)->where('is_active', true)
            ->whereHas('role', fn ($role) => $role->where('institution_id', $membership->institution_id)
                ->where('key', $leaderKey))->exists()
            ? ['reports.approve', 'reports.publish', 'reports.access.override'] : [];

        if ($user->role === 'admin' && $membership->is_default) {
            return array_values(array_diff($permissions, $leadershipOnly));
        }

        $assignedPermissions = $user->institutionRoleAssignments()
            ->where('institution_id', $membership->institution_id)
            ->where('is_active', true)
            ->with('role')
            ->get()
            ->flatMap(function ($assignment) use ($membership): array {
                $role = $assignment->role;
                if (! $role || $role->institution_id !== $membership->institution_id) {
                    return [];
                }

                $availableLevels = $role->available_levels;
                if (is_array($availableLevels)
                    && ($membership->institution->academic_level === null
                        || ! in_array($membership->institution->academic_level, $availableLevels, true))) {
                    return [];
                }

                return $role->permissions ?? [];
            })
            ->filter(fn (string $permission): bool => in_array($permission, $permissions, true));

        if ($user->role === 'instructor' && Schema::hasTable('institution_teaching_assignments')
            && InstitutionTeachingAssignment::query()
                ->where('institution_id', $membership->institution_id)
                ->where('teacher_user_id', $user->id)
                ->where('is_active', true)
                ->exists()) {
            $assignedPermissions = $assignedPermissions->concat(['reports.view', 'reports.submit']);
        }

        return $assignedPermissions
            ->diff($leadershipOnly)
            ->unique()
            ->values()
            ->all();
    }
}
