import { Link, usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import GoogleAnalytics from '@/components/google-analytics';
import MetaPixel from '@/components/meta-pixel';
import Main from './main';

interface Props {
   title: string;
   description: string;
   headline?: string;
   subtitle?: string;
   children: React.ReactNode;
}

const AuthLayout = ({
   children,
   title,
   description,
   headline,
   subtitle,
}: Props) => {
   const { props } = usePage<SharedData>();

   return (
      <Main>
         <MetaPixel />
         <GoogleAnalytics />

         <div className="school-auth mx-auto flex min-h-svh">
            <aside className="school-auth-image">
               <img src="/assets/images/st-gideon-campus.jpg" alt="" decoding="async" />
               <div><p>{props.system?.fields?.name}</p><h2>{headline || title}</h2>{subtitle && <span>{subtitle}</span>}</div>
            </aside>
            {/* ── Right panel (always visible) ─────────────────────────── */}
            <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-10 md:px-10">
               {/* Mobile-only logo */}

               <div className="w-full max-w-[420px] space-y-12">
                  <div className="flex w-full items-center justify-center md:justify-start">
                     <Link href="/">
                        <AppLogo className="h-8 w-auto" />
                     </Link>
                  </div>

                  <div className="flex flex-col gap-7">
                     {/* Page title block */}
                     <div className="space-y-1.5">
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                           {title}
                        </h1>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                           {description}
                        </p>
                     </div>

                     {/* Form content */}
                     {children}
                  </div>
               </div>
            </div>
         </div>
      </Main>
   );
};

export default AuthLayout;
