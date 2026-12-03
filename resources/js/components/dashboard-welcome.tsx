import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, School } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardWelcome() {
   const { auth, institutionContext, system } = usePage<SharedData>().props;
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
         <Link href="/" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4">
            Back to website <ArrowUpRight aria-hidden="true" className="size-4" />
         </Link>
      </section>
   );
}
