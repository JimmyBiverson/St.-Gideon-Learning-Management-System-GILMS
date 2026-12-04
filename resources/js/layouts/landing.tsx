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
   const { props } = usePage<FrontendPageProps>();
   const { page, frontend, customize } = props;
   const isPublicFrontend = publicFrontend && !language && !customize;

   useEffect(() => {
      if (!isPublicFrontend) return;
      const root = document.documentElement;
      root.classList.add('public-frontend-scroll');
      const media = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
      let instance: import('lenis').default | undefined;
      let version = 0;
      const sync = async () => {
         const current = ++version;
         instance?.destroy();
         if (!media.matches) return;
         const { default: Lenis } = await import('lenis');
         if (current === version) instance = new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true });
      };
      void sync();
      media.addEventListener('change', sync);
      return () => {
         version++;
         instance?.destroy();
         media.removeEventListener('change', sync);
         root.classList.remove('public-frontend-scroll');
      };
   }, [isPublicFrontend]);

   useEffect(() => {
      if (!isPublicFrontend) return;
      const motion = matchMedia('(min-width: 768px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)');
      const scenes = Array.from(document.querySelectorAll<HTMLElement>('.school-scene, [data-school-footer-cta]'));
      let frame = 0;
      const paint = () => {
         frame = 0;
         for (const scene of scenes) {
            if (!motion.matches) {
               scene.style.removeProperty('--scene-progress');
               continue;
            }
            const card = scene.firstElementChild;
            if (!card) continue;
            const bounds = scene.getBoundingClientRect();
            const stickyTop = Number.parseFloat(getComputedStyle(card).top) || 0;
            const padding = Number.parseFloat(getComputedStyle(scene).paddingBottom) || 0;
            const available = document.documentElement.scrollHeight - innerHeight - (window.scrollY + bounds.top - stickyTop);
            const travel = Math.max(1, Math.min(available, bounds.height - card.getBoundingClientRect().height - padding));
            const progress = Math.min(1, Math.max(0, (stickyTop - bounds.top) / travel));
            scene.style.setProperty('--scene-progress', Math.sin(Math.PI * progress).toFixed(3));
         }
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
      paint();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      motion.addEventListener('change', schedule);
      return () => {
         cancelAnimationFrame(frame);
         window.removeEventListener('scroll', schedule);
         window.removeEventListener('resize', schedule);
         motion.removeEventListener('change', schedule);
         scenes.forEach(scene => scene.style.removeProperty('--scene-progress'));
      };
   }, [isPublicFrontend, page?.id]);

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
