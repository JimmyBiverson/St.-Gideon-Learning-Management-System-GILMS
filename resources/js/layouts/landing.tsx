import { usePage } from '@inertiajs/react';
import React, { useEffect } from 'react';
import GoogleAnalytics from '@/components/google-analytics';
import MetaPixel from '@/components/meta-pixel';
import Footer from './footer';
import Main from './main';
import Navbar from './navbar';

interface LayoutProps {
   children: React.ReactNode;
   language?: boolean;
   publicFrontend?: boolean;
}

const LandingLayout = ({
   children,
   language = false,
   publicFrontend = false,
}: LayoutProps) => {
   const { props, url } = usePage<FrontendPageProps>();
   const { page, frontend, customize } = props;
   const isPublicFrontend = publicFrontend && !language && !customize;

   useEffect(() => {
      if (!isPublicFrontend) return;
      let cancelled = false;
      let dispose: (() => void) | undefined;

      void import('@/lib/school-scroll').then(({ startSchoolScroll }) => {
         if (!cancelled) dispose = startSchoolScroll();
      }).catch(error => console.error('School scroll animation could not load', error));

      return () => {
         cancelled = true;
         dispose?.();
      };
   }, [isPublicFrontend, url]);

   const lastSegment =
      typeof window !== 'undefined'
         ? window.location.href.split('/').pop()
         : (page?.slug ?? '');

   const navbarHeight =
      lastSegment === 'careers'
         ? false
         : page
           ? page.type === 'home' || page.type !== 'inner'
              ? true
              : false
           : true;

   const customizable = frontend
      ? false
      : page
        ? page.slug === 'about-us' ||
          page.slug === 'our-team' ||
          page.type !== 'inner_page'
        : false;

   return (
      <Main>
         <MetaPixel />
         <GoogleAnalytics />

         <div
            data-site-shell={language ? 'student-portal' : 'landing'}
            className="flex min-h-screen flex-col justify-between overflow-x-clip bg-background text-foreground"
         >
            <a
               href="#page-content"
               className="sr-only z-[60] rounded-md bg-background px-4 py-3 text-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:outline-2 focus:outline-offset-2 focus:outline-ring"
            >
               Skip to content
            </a>
            <Navbar
               heightCover={navbarHeight}
               customizable={customizable}
               language={language}
            />
            <main id="page-content" tabIndex={-1}>
               {children}
            </main>

            <Footer />
         </div>
      </Main>
   );
};

export default LandingLayout;
