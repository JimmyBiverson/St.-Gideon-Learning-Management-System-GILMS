import { select as selectInstitution } from '@/routes/institutions';
import { router, usePage } from '@inertiajs/react';
import { School } from 'lucide-react';
import Appearance from '@/components/appearance';
import Language from '@/components/language';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { NotificationsDrawer } from '@/layouts/dashboard/partials/notifications-drawer';
import { ProfileDrawer } from '@/layouts/dashboard/partials/profile-drawer';
import { SettingsDrawer } from '@/layouts/dashboard/partials/settings-drawer';

const DashboardHeader = () => {
   const { isAdmin } = useAuth();
   const { props } = usePage<SharedData>();
   const { institutionContext, system } = props;

   return (
      <header className="absolute top-0 z-30 flex h-16 w-full shrink-0 items-center gap-2 border-b border-border bg-card/95 px-2 backdrop-blur-md sm:px-4 md:px-6">
         <div className="flex min-w-0 w-full items-center justify-between gap-2 sm:gap-3">
            {/* Left: sidebar trigger + breadcrumbs */}
            <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
               <SidebarTrigger
                  variant="ghost"
                  className="-ml-1 h-10 w-10 flex-shrink-0 rounded-full bg-transparent text-xl [&>svg]:!h-5 [&>svg]:!w-5"
               />
               {(props.institutionChoices?.length ?? 0) > 1 && (
                  <select aria-label="Active school" className="w-20 min-w-0 max-w-[32vw] truncate rounded-md border bg-background px-1 py-1 text-xs sm:w-44 sm:max-w-44 sm:px-2 sm:text-sm" value={institutionContext?.id ?? ''}
                     onChange={(event) => router.post(selectInstitution.url(Number(event.target.value)), {}, { preserveState: false })}>
                     {!institutionContext && <option value="">Select school</option>}
                     {props.institutionChoices?.map((school) => <option key={school.id} value={school.id}>{school.name}{school.academic_level && ' · ' + school.academic_level}</option>)}
                  </select>
               )}
               {institutionContext && (
                  <span className="hidden max-w-40 truncate rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground sm:inline-block" title={institutionContext.roles?.join(' · ')}>
                     {institutionContext.roles?.join(' · ') || (isAdmin ? 'Administrator' : props.auth.user.role)}
                  </span>
               )}
               {institutionContext && (
                  <div className="hidden min-w-0 items-center gap-2 sm:flex">
                     <School className="size-4 shrink-0 text-primary" aria-hidden="true" />
                     <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-semibold">{institutionContext.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                           {institutionContext.activePeriod?.name ?? 'No current academic period'}
                        </p>
                     </div>
                  </div>
               )}
            </div>

            {/* Right: action buttons */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
               {system.fields.language_selector && <Language />}
               {!isAdmin && <Appearance buttonClass="h-10 w-10" />}
               <NotificationsDrawer />
               {isAdmin && <SettingsDrawer />}
               <ProfileDrawer />
            </div>
         </div>
      </header>
   );
};

export default DashboardHeader;
