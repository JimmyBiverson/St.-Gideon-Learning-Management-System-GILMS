import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export function startSchoolScroll() {
   gsap.registerPlugin(ScrollTrigger);
   const motion = gsap.matchMedia();

   motion.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({
         duration: 1.15,
         easing: value => Math.min(1, 1.001 - 2 ** (-10 * value)),
         smoothWheel: true,
         syncTouch: false,
         wheelMultiplier: 1,
         autoResize: true,
         anchors: true,
         allowNestedScroll: true,
      });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      return () => {
         gsap.ticker.remove(tick);
         lenis.destroy();
      };
   });

   motion.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const root = document.documentElement;
      root.classList.add('school-motion-ready');
      const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-school-pin-spacer]'));
      const imageEvents = new AbortController();

      for (const spacer of scenes) {
         const scene = spacer.querySelector<HTMLElement>('[data-school-pin]');
         const media = scene?.querySelector('[data-school-pin-media]');
         const ring = scene?.querySelector('[data-school-pin-ring]');
         const content = scene?.querySelector('[data-school-pin-content]');
         const intro = scene?.querySelector('[data-school-pin-intro]');
         if (!scene || !media || !ring || !content) continue;

         const timeline = gsap.timeline({
            scrollTrigger: {
               trigger: scene,
               pin: true,
               pinSpacer: spacer,
               start: 'top top',
               end: '+=200%',
               scrub: 1,
               anticipatePin: 1,
            },
         });
         timeline.fromTo(media, { clipPath: 'circle(84px at 50% 50%)', scale: 1.18 }, {
            clipPath: 'circle(120% at 50% 50%)', scale: 1, duration: 2, ease: 'power2.in',
         }, 0);
         timeline.fromTo(ring, { scale: 2, autoAlpha: 1 }, {
            scale: 420, autoAlpha: 0, duration: 2, ease: 'power2.in',
         }, 0);
         if (intro) {
            timeline.fromTo(intro, { autoAlpha: 1, y: 0 }, {
               autoAlpha: 0, y: -24, duration: 0.8, ease: 'power2.out',
            }, 0.15);
         }
         timeline.fromTo(content, { autoAlpha: 0, scale: 1.18 }, {
            autoAlpha: 1, scale: 1, duration: 1, ease: 'power2.out',
         }, 1);
      }

      const refresh = () => ScrollTrigger.refresh();
      for (const image of document.querySelectorAll<HTMLImageElement>('#page-content img')) {
         if (image.complete) continue;
         image.addEventListener('load', refresh, { once: true, signal: imageEvents.signal });
         image.addEventListener('error', refresh, { once: true, signal: imageEvents.signal });
      }
      ScrollTrigger.refresh();
      return () => {
         imageEvents.abort();
         root.classList.remove('school-motion-ready');
      };
   });

   motion.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      const intro = document.querySelector<HTMLElement>('.school-home-scene [data-school-pin-intro]');
      if (!intro) return;

      gsap.to(intro, {
         autoAlpha: 0,
         y: -24,
         ease: 'none',
         scrollTrigger: { trigger: intro, start: 'center top', end: 'bottom top', scrub: true },
      });
   });

   return () => motion.revert();
}
