import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, School } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardWelcome() {
   const { props: { auth, institutionContext, institutionPermissions, system }, url } = usePage<SharedData>();
   const currentPath = url.split('?')[0];
   const schoolWorkspace = [
      ['finance.dashboard.view', '/dashboard/school-academics'],
      ['institution.students.manage', '/dashboard/school-academics/rosters'],
      ['reports.view', '/dashboard/school-academics/reports'],
      ['reports.access.override', '/dashboard/school-academics'],
      ['institution.roles.manage', '/dashboard/institution-access'],
      ['institution.dashboard.view', '/dashboard/school-academics/workspace'],
   ].find(([permission]) => institutionPermissions?.includes(permission))?.[1];
   const onSchoolWorkspace = currentPath.startsWith('/dashboard/school-academics') || currentPath.startsWith('/dashboard/institution-access');
   const lmsPath = auth.user.role === 'student' ? '/student/courses' : auth.user.role === 'instructor' ? '/dashboard' : null;
   const workspaceLink = onSchoolWorkspace ? lmsPath : schoolWorkspace;
   return (
      <section className="mb-6 flex flex-col gap-5 rounded-2xl bg-[#10283d] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
         <div className="flex min-w-0 items-center gap-4">
            <Avatar className="size-14 border-2 border-white/30 sm:size-16">
               {auth.user.photo && <AvatarImage src={auth.user.photo} alt={auth.user.name} />}
               <AvatarFallback className="bg-emerald-900 font-semibold text-emerald-100">
                  {auth.user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')}
               </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm text-emerald-200">
               <School aria-hidden="true" className="size-4 shrink-0" />
               {institutionContext?.name ?? system.fields.name}
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Welcome, {auth.user.name}</p>
            </div>
         </div>
         <div className="flex shrink-0 flex-wrap gap-2">
            {workspaceLink && workspaceLink !== currentPath && (
               <Link href={workspaceLink} className="inline-flex w-fit items-center rounded-lg border border-white/30 px-4 py-2 text-sm font-medium hover:bg-white/10">
                  {onSchoolWorkspace ? auth.user.role === 'student' ? 'My learning' : 'Instructor dashboard' : 'School workspace'}
               </Link>
            )}
            <Link href="/" className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4">
               Back to website <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
         </div>
      </section>
   );
}
