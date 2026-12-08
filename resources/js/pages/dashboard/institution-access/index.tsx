import { store as storeInstitution } from '@/routes/institutions';
import { Link, useForm, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Plus, Shield, Users } from 'lucide-react';
import Breadcrumbs from '@/components/breadcrumbs';
import InputError from '@/components/input-error';
import LoadingButton from '@/components/loading-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/layouts/dashboard/layout';

interface InstitutionAccessPageProps extends SharedData {
   institution: {
      id: number;
      name: string;
      academic_level: 'primary' | 'secondary' | 'tertiary' | null;
   };
   users: {
      data: InstitutionAccessUser[];
      links: Array<{ url: string | null; label: string; active: boolean }>;
   };
   membersCount: number;
   memberSearch: string;
   roles: InstitutionAccessRole[];
   permission_catalog: Record<string, { name: string; category: string }>;
   assignable_permissions: string[];
}

interface InstitutionAccessUser {
   id: number;
   name: string;
   email: string;
   legacy_role: string;
   roles: Array<{ id: number; key: string; name: string }>;
}

interface InstitutionAccessRole {
   id: number;
   key: string;
   name: string;
   category: string;
   description: string | null;
   permissions: string[];
   available_levels: string[] | null;
   is_system: boolean;
}

const accessUrl = '/dashboard/institution-access';
const levels = [
   { key: 'primary', label: 'Primary' },
   { key: 'secondary', label: 'Secondary' },
   { key: 'tertiary', label: 'Tertiary' },
] as const;

const InstitutionAccess = () => {
   const { props } = usePage<InstitutionAccessPageProps>();
   const school = useForm({ name: '', academic_level: 'primary' });
   const { institution, users, membersCount, memberSearch, roles, permission_catalog, assignable_permissions } = props;

   return (
      <>
         <Breadcrumbs
            title="Institution access"
            breadcrumbs={[
               { title: 'Dashboard', href: '/dashboard' },
               { title: 'Institution access' },
            ]}
            className="mb-4"
         />

         <div className="space-y-6">
            {props.auth.user?.role === 'admin' && (
               <details className="rounded-xl border bg-card p-4">
                  <summary className="cursor-pointer font-semibold">Add a school</summary>
                  <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); school.post(storeInstitution.url()); }}>
                     <label className="grid gap-2">School name<input required maxLength={160} className="rounded-md border bg-background p-2" value={school.data.name} onChange={e => school.setData('name', e.target.value)} /><InputError message={school.errors.name} /></label>
                     <label className="grid gap-2">School level<select className="rounded-md border bg-background p-2" value={school.data.academic_level} onChange={e => school.setData('academic_level', e.target.value)}><option value="primary">Primary</option><option value="secondary">Secondary</option><option value="tertiary">Tertiary / University</option></select><InputError message={school.errors.academic_level} /></label>
                     <Button type="submit" disabled={school.processing}>Create and open school</Button>
                  </form>
               </details>
            )}
            <Card className="overflow-hidden border-border">
               <CardHeader className="gap-3 border-b border-border bg-muted/40 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                     <CardTitle className="flex items-center gap-2 text-lg">
                        <Shield className="size-5 text-primary" />
                        {institution.name}
                     </CardTitle>
                     <CardDescription>
                        Assign institution-scoped access. These roles never grant platform-wide administrator privileges.
                     </CardDescription>
                  </div>
                  <Badge variant="outline">
                     {institution.academic_level
                        ? levels.find((level) => level.key === institution.academic_level)?.label
                        : 'Institution level not set'}
                  </Badge>
               </CardHeader>
               <CardContent className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
                  <SummaryCard icon={<Users className="size-4" />} label="Institution members" value={membersCount} />
                  <SummaryCard icon={<Shield className="size-4" />} label="Available role templates" value={roles.filter((role) => role.is_system).length} />
                  <SummaryCard icon={<Plus className="size-4" />} label="Custom roles" value={roles.filter((role) => !role.is_system).length} />
               </CardContent>
            </Card>

            {!institution.academic_level && (
               <div
                  role="status"
                  className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
               >
                  Choose the institution level in settings before assigning level-specific roles. Existing custom terminology is preserved.
               </div>
            )}

            <Card className="p-4 sm:p-5">
               <form
                  className="flex flex-col gap-3 sm:flex-row sm:items-end"
                  method="get"
                  action={accessUrl}
               >
                  <div className="flex-1 space-y-2">
                     <Label htmlFor="institution-member-search">Find a member</Label>
                     <Input
                        id="institution-member-search"
                        name="member_search"
                        defaultValue={memberSearch}
                        maxLength={120}
                        placeholder="Search by name or email"
                     />
                  </div>
                  <Button type="submit" variant="outline">Search members</Button>
               </form>
               <p className="mt-2 text-xs text-muted-foreground">
                  Showing {users.data.length} members per page. Search across the institution roster to assign board and staff responsibilities.
               </p>
            </Card>

            <Card>
               <CardHeader className="gap-2 border-b border-border">
                  <CardTitle>Board, staff, and learner roles</CardTitle>
                  <CardDescription>
                     Use this screen to give an existing staff member a responsibility such as Headteacher, Class Teacher, or Bursar. Pick the person first, then choose only the roles they perform. Assign subjects and classes separately in Academic rosters.
                  </CardDescription>
               </CardHeader>
               <CardContent className="divide-y divide-border p-0">
                  {users.data.length === 0 ? (
                     <p className="p-6 text-sm text-muted-foreground">No active members are linked to this institution.</p>
                  ) : (
                     users.data.map((user) => (
                        <MemberRoleEditor
                           key={user.id}
                           user={user}
                           roles={roles}
                           institutionLevel={institution.academic_level}
                           assignablePermissions={assignable_permissions}
                        />
                     ))
                  )}
               </CardContent>
            </Card>

            {users.links.length > 3 && (
               <nav className="flex flex-wrap justify-center gap-2" aria-label="Institution members pages">
                  {users.links.map((link, index) => (
                     link.url ? (
                        <Link
                           key={`${link.label}-${index}`}
                           href={link.url}
                           aria-current={link.active ? 'page' : undefined}
                           className={`rounded-md border px-3 py-2 text-sm ${
                              link.active
                                 ? 'border-primary bg-primary text-primary-foreground'
                                 : 'border-border bg-card hover:bg-muted'
                           }`}
                        >
                           {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                        </Link>
                     ) : (
                        <span
                           key={`${link.label}-${index}`}
                           className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground"
                        >
                           {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                        </span>
                     )
                  ))}
               </nav>
            )}

            {assignable_permissions.length > 0 && <details className="rounded-xl border bg-card p-4">
               <summary className="cursor-pointer font-semibold">Custom role settings</summary>
               <div className="mt-4"><CustomRoleForm permissionCatalog={permission_catalog} assignablePermissions={assignable_permissions} /></div>
            </details>}
         </div>
      </>
   );
};

function SummaryCard({
   icon,
   label,
   value,
}: {
   icon: ReactNode;
   label: string;
   value: number;
}) {
   return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-4">
         <div className="rounded-md bg-primary/10 p-2 text-primary">{icon}</div>
         <div>
            <p className="text-xl font-semibold tabular-nums">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
         </div>
      </div>
   );
}

function MemberRoleEditor({
   user,
   roles,
   institutionLevel,
   assignablePermissions,
}: {
   user: InstitutionAccessUser;
   roles: InstitutionAccessRole[];
   institutionLevel: InstitutionAccessPageProps['institution']['academic_level'];
   assignablePermissions: string[];
}) {
   const [open, setOpen] = useState(false);
   const form = useForm({ role_ids: user.roles.map((role) => role.id) });
   const visibleRoles = roles.filter(
      (role) => role.available_levels === null || role.available_levels.includes(institutionLevel ?? ''),
   );

   const toggleRole = (roleId: number, checked: boolean) => {
      form.setData(
         'role_ids',
         checked
            ? [...new Set([...form.data.role_ids, roleId])]
            : form.data.role_ids.filter((id) => id !== roleId),
      );
   };

   return (
      <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
         <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
               {user.roles.length > 0 ? (
                  user.roles.map((role) => <Badge key={role.id} variant="secondary">{role.name}</Badge>)
               ) : (
                  <span className="text-xs text-muted-foreground">No institution role assigned</span>
               )}
               {user.legacy_role === 'admin' && <Badge variant="outline">Legacy institution admin</Badge>}
            </div>
         </div>

         <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
               <Button type="button" variant="outline" className="shrink-0">
                  Manage roles
               </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
               <DialogHeader>
                  <DialogTitle>Roles for {user.name}</DialogTitle>
                  <DialogDescription>
                     Select only the responsibilities this person needs. Financial permissions are separate from academic publication.
                  </DialogDescription>
               </DialogHeader>
               <form
                  className="space-y-5"
                  onSubmit={(event) => {
                     event.preventDefault();
                     form.put(`${accessUrl}/users/${user.id}/roles`, {
                        preserveScroll: true,
                        onSuccess: () => setOpen(false),
                     });
                  }}
               >
                  <div className="grid gap-3 sm:grid-cols-2">
                     {visibleRoles.map((role) => {
                        const canAssign = role.permissions.every((permission) =>
                           assignablePermissions.includes(permission),
                        );

                        return (
                           <label
                              key={role.id}
                              className={`flex gap-3 rounded-lg border border-border p-3 ${
                                 canAssign ? 'cursor-pointer hover:bg-muted/40' : 'cursor-not-allowed opacity-55'
                              }`}
                           >
                              <Checkbox
                                 checked={form.data.role_ids.includes(role.id)}
                                 disabled={!canAssign || form.processing}
                                 onCheckedChange={(checked) => toggleRole(role.id, checked === true)}
                              />
                              <span className="min-w-0">
                                 <span className="block font-medium">{role.name}</span>
                                 <span className="mt-1 block text-xs text-muted-foreground">{role.category}</span>
                                 {role.description && (
                                    <span className="mt-1 block text-xs text-muted-foreground">{role.description}</span>
                                 )}
                                 {!canAssign && (
                                    <span className="mt-1 block text-xs text-destructive">
                                       You cannot grant permissions you do not have.
                                    </span>
                                 )}
                              </span>
                           </label>
                        );
                     })}
                  </div>
                  <InputError message={form.errors.role_ids} />
                  <LoadingButton loading={form.processing} className="w-full sm:w-auto">
                     Save role assignments
                  </LoadingButton>
               </form>
            </DialogContent>
         </Dialog>
      </div>
   );
}

function CustomRoleForm({
   permissionCatalog,
   assignablePermissions,
}: {
   permissionCatalog: InstitutionAccessPageProps['permission_catalog'];
   assignablePermissions: string[];
}) {
   const form = useForm({
      name: '',
      category: 'Administration',
      description: '',
      permissions: [] as string[],
      available_levels: [] as string[],
   });

   const toggleValue = (key: 'permissions' | 'available_levels', value: string, checked: boolean) => {
      const current = form.data[key];
      form.setData(key, checked ? [...new Set([...current, value])] : current.filter((entry) => entry !== value));
   };

   const groupedPermissions = Object.entries(permissionCatalog).reduce<Record<string, Array<[string, { name: string; category: string }]>>>(
      (groups, entry) => {
         const [key, permission] = entry;
         if (assignablePermissions.includes(key)) {
            groups[permission.category] ??= [];
            groups[permission.category].push(entry);
         }
         return groups;
      },
      {},
   );

   return (
      <Card>
         <CardHeader className="gap-2 border-b border-border">
            <CardTitle>Create a custom role</CardTitle>
            <CardDescription>
               Custom roles can only contain permissions that you already hold. Platform roles cannot be created or assigned here.
            </CardDescription>
         </CardHeader>
         <CardContent className="p-4 sm:p-6">
            <form
               className="space-y-5"
               onSubmit={(event) => {
                  event.preventDefault();
                  form.post(`${accessUrl}/roles`, {
                     preserveScroll: true,
                     onSuccess: () => form.reset(),
                  });
               }}
            >
               <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                     <Label htmlFor="custom-role-name">Role name</Label>
                     <Input
                        id="custom-role-name"
                        value={form.data.name}
                        maxLength={100}
                        onChange={(event) => form.setData('name', event.target.value)}
                     />
                     <InputError message={form.errors.name} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="custom-role-category">Category</Label>
                     <select
                        id="custom-role-category"
                        value={form.data.category}
                        onChange={(event) => form.setData('category', event.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                     >
                        {['Administration', 'Academics', 'Leadership', 'Finance', 'Teaching', 'Support', 'Learners'].map((category) => (
                           <option key={category} value={category}>{category}</option>
                        ))}
                     </select>
                     <InputError message={form.errors.category} />
                  </div>
               </div>

               <div className="space-y-2">
                  <Label htmlFor="custom-role-description">Description</Label>
                  <Textarea
                     id="custom-role-description"
                     value={form.data.description}
                     maxLength={1000}
                     onChange={(event) => form.setData('description', event.target.value)}
                  />
                  <InputError message={form.errors.description} />
               </div>

               <fieldset className="space-y-3">
                  <legend className="text-sm font-medium">Available institution levels</legend>
                  <p className="text-xs text-muted-foreground">Leave all unchecked to make this role available at every level.</p>
                  <div className="flex flex-wrap gap-4">
                     {levels.map((level) => (
                        <label key={level.key} className="flex items-center gap-2 text-sm">
                           <Checkbox
                              checked={form.data.available_levels.includes(level.key)}
                              onCheckedChange={(checked) => toggleValue('available_levels', level.key, checked === true)}
                           />
                           {level.label}
                        </label>
                     ))}
                  </div>
               </fieldset>

               <fieldset className="space-y-4">
                  <legend className="text-sm font-medium">Permissions</legend>
                  {Object.entries(groupedPermissions).map(([category, permissions]) => (
                     <div key={category} className="rounded-lg border border-border p-4">
                        <h3 className="mb-3 text-sm font-semibold">{category}</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                           {permissions.map(([key, permission]) => (
                              <label key={key} className="flex items-center gap-2 text-sm">
                                 <Checkbox
                                    checked={form.data.permissions.includes(key)}
                                    onCheckedChange={(checked) => toggleValue('permissions', key, checked === true)}
                                 />
                                 {permission.name}
                              </label>
                           ))}
                        </div>
                     </div>
                  ))}
                  <InputError message={form.errors.permissions} />
               </fieldset>

               <LoadingButton loading={form.processing} className="w-full sm:w-auto">
                  Create custom role
               </LoadingButton>
            </form>
         </CardContent>
      </Card>
   );
}

InstitutionAccess.layout = (page: ReactNode) => <DashboardLayout children={page} />;

export default InstitutionAccess;
