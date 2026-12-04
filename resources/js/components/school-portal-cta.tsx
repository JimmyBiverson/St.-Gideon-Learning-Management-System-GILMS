import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { applyImageFallback, resolveImageUrl } from '@/lib/media-url';
import { index as login } from '@/routes/login';

export default function SchoolPortalCta({ image }: { image?: string }) {
   const { auth, system, institutionLevel } = usePage<SharedData & { institutionLevel?: string }>().props;
   const titles: Record<string, string> = {
      primary: 'Primary learner portal',
      secondary: 'Secondary student portal',
      tertiary: 'Tertiary student portal',
   };
   const campusImage = '/assets/images/st-gideon-campus.jpg';
   const photo = image && !/St[. -]+Gideon[- ]hero[- ]image[.]png/i.test(image) ? image : campusImage;

   return <section data-school-footer-cta data-school-pin-spacer aria-labelledby="student-portal-heading" className="border-y border-border bg-muted/40 px-5 py-10 sm:px-8 sm:py-16">
      <div data-school-pin className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border bg-card shadow-card md:grid-cols-2">
         <div data-school-pin-content className="school-portal-copy flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14">
            <p className="text-sm font-semibold text-primary">{system.fields.name}</p>
            <h2 id="student-portal-heading" className="mt-3 text-3xl font-semibold sm:text-4xl">{titles[institutionLevel ?? ''] ?? 'Student learning portal'}</h2>
            <p className="mt-4 text-base text-muted-foreground">Find classes, learning activities, and school updates in your workspace.</p>
            <Link href={login.url()} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
               {auth.user ? 'Open my workspace' : 'Portal sign in'} <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
         </div>
         <div data-school-pin-media className="relative min-h-56 overflow-hidden bg-muted md:min-h-80">
            <img src={resolveImageUrl(photo, campusImage)} alt="" loading="lazy" decoding="async"
               onError={event => applyImageFallback(event.currentTarget, campusImage)} className="absolute inset-0 h-full w-full object-cover" />
         </div>
         <span className="school-pin-ring" data-school-pin-ring aria-hidden="true" />
      </div>
   </section>;
}
