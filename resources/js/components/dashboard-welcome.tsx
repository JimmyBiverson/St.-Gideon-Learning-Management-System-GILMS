import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, School } from 'lucide-react';

export default function DashboardWelcome() {
   const { auth, institutionContext, system } = usePage<SharedData>().props;
   return (
      <section className="mb-6 flex flex-col gap-5 rounded-2xl bg-[#10283d] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
         <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm text-emerald-200">
               <School aria-hidden="true" className="size-4 shrink-0" />
               {institutionContext?.name ?? system.fields.name}
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Welcome, {auth.user.name}</p>
         </div>
         <Link href="/" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4">
            Back to website <ArrowUpRight aria-hidden="true" className="size-4" />
         </Link>
      </section>
   );
}
