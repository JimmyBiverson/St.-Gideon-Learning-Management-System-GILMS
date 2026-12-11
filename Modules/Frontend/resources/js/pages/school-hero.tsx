import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUpRight, BookOpen, ChevronDown, GraduationCap, Laptop, LibraryBig, LogIn, Mouse, Sparkles, Sprout } from 'lucide-react';
import { index as login } from '@/routes/login';
import { resolveSchoolPhoto, applyImageFallback } from '@/lib/media-url';
import './school-welcome.css';

interface HeroProps {
   title: string;
   welcomeTitle: string;
   description?: string;
   image: string;
   signedIn: boolean;
   level?: string | null;
}

export default function SchoolHero({ title, welcomeTitle, description, image, signedIn, level }: HeroProps) {
   const hasWelcomePrefix = /^welcome to\s/i.test(welcomeTitle);
   const programme = level === 'secondary' ? 'Secondary education'
      : level === 'tertiary' ? 'Higher education' : 'Nursery & Primary';

   return (
      <section className="school-scene school-home-scene" data-school-pin-spacer aria-label={title}>
         <div className="school-hero" data-school-pin>
            <div className="school-hero-photo" data-school-pin-media>
               <img src={resolveSchoolPhoto(image)} alt="" fetchPriority="high" decoding="async"
                  onError={event => applyImageFallback(event.currentTarget, '/assets/images/students-1.jpg')} />
            </div>
            <span className="school-pin-ring" data-school-pin-ring aria-hidden="true" />
            <div className="school-welcome" data-school-pin-intro>
               <div className="school-welcome-orbit" aria-hidden="true" />
               <div className="school-welcome-wave" aria-hidden="true" />
               <div className="school-welcome-particles" aria-hidden="true">
                  <i /><i /><i /><i /><i /><i />
               </div>
               <div className="school-welcome-frame">
                  <div className="school-welcome-badge school-welcome-programme school-welcome-enter">
                     <BookOpen aria-hidden="true" /> {programme}
                  </div>
                  <div className="school-welcome-photo school-welcome-classroom school-welcome-enter">
                     <img src="/assets/images/welcome-classroom.webp" alt="" decoding="async" width="560" height="420" />
                  </div>
                  <div className="school-welcome-photo school-welcome-workbook school-welcome-enter">
                     <img src="/assets/images/welcome-workbook.webp" alt="" decoding="async" width="560" height="420" />
                  </div>
                  <div className="school-welcome-badge school-welcome-motto school-welcome-enter">
                     <Sprout aria-hidden="true" /> Learn · Discover · Grow
                  </div>
                  <div className="school-welcome-badge school-welcome-digital school-welcome-enter">
                     <Laptop aria-hidden="true" /> Digital learning
                  </div>
                  <div className="school-welcome-photo school-welcome-schoolyard school-welcome-enter">
                     <img src="/assets/images/welcome-schoolyard.webp" alt="" decoding="async" width="560" height="420" />
                  </div>
                  <span className="school-welcome-doodle school-welcome-cap school-welcome-enter" aria-hidden="true"><GraduationCap /></span>
                  <span className="school-welcome-doodle school-welcome-books school-welcome-enter" aria-hidden="true"><LibraryBig /></span>
                  <span className="school-welcome-doodle school-welcome-sparkles school-welcome-enter" aria-hidden="true"><Sparkles /></span>

                  <div className="school-welcome-copy">
                     <h1 className="school-welcome-enter">{hasWelcomePrefix ? <>
                        <span>{welcomeTitle.slice(0, 10)}</span>
                        {welcomeTitle.slice(10).trim()}
                     </> : welcomeTitle}</h1>
                     <p className="school-welcome-tagline school-welcome-enter">Where young minds grow</p>
                     <div className="school-welcome-actions school-welcome-enter">
                        <a href="#school-academics"><GraduationCap aria-hidden="true" /> Explore academics</a>
                        {!signedIn && <Link href={login.url()}><LogIn aria-hidden="true" /> Portal sign in</Link>}
                     </div>
                  </div>
                  <a href="#school-academics" className="school-welcome-scroll school-welcome-enter">
                     <Mouse aria-hidden="true" /> Scroll to explore <ChevronDown aria-hidden="true" />
                  </a>
               </div>
            </div>
            <div className="school-hero-copy" data-school-pin-content>
               <h2>{title}</h2>
               {description && <p>{description}</p>}
               <div className="school-hero-actions">
                  <a href="#school-academics">Explore academics <ArrowDown size={17} /></a>
                  {!signedIn && <Link href={login.url()}>Portal sign in <ArrowUpRight size={17} /></Link>}
               </div>
            </div>
         </div>
      </section>
   );
}
