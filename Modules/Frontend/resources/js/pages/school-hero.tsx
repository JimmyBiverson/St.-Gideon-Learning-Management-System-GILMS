import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { index as login } from '@/routes/login';
import { resolveSchoolPhoto, applyImageFallback } from '@/lib/media-url';

interface HeroProps {
   title: string;
   welcomeTitle: string;
   description?: string;
   image: string;
   signedIn: boolean;
}

export default function SchoolHero({ title, welcomeTitle, description, image, signedIn }: HeroProps) {
   return (
      <section className="school-scene" data-school-pin-spacer aria-label={title}>
         <div className="school-hero" data-school-pin>
            <div className="school-hero-photo" data-school-pin-media>
               <img src={resolveSchoolPhoto(image)} alt="" fetchPriority="high" decoding="async"
                  onError={event => applyImageFallback(event.currentTarget, '/assets/images/students-1.jpg')} />
            </div>
            <span className="school-pin-ring" data-school-pin-ring aria-hidden="true" />
            <div className="school-hero-welcome" data-school-pin-intro aria-hidden="true">{welcomeTitle}</div>
            <div className="school-hero-copy" data-school-pin-content>
               <h1>
                  <span className="school-hero-static-title">{welcomeTitle}</span>
                  <span className="school-hero-reveal-title">{title}</span>
               </h1>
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
