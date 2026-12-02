import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { index as login } from '@/routes/login';

interface HeroProps {
   title: string;
   description?: string;
   image: string;
   signedIn: boolean;
}

export function schoolPhoto(value?: string | null): string {
   if (value && /St[. -]+Gideon[- ]hero[- ]image[.]png/i.test(value)) return '/assets/images/st-gideon-campus.jpg';
   if (!value) return '/assets/images/students-1.jpg';
   const match = value.match(/^https?:\/\/(?:www\.)?gilms\.ac\.ug(\/storage\/[^?#]+)(?:[?#].*)?$/i);
   return match?.[1] ?? value;
}

export default function SchoolHero({ title, description, image, signedIn }: HeroProps) {
   return (
      <section className="school-scene" aria-label={title}>
         <div className="school-hero">
            <div className="school-hero-photo">
               <img src={schoolPhoto(image)} alt="" fetchPriority="high" decoding="async"
                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/assets/images/students-1.jpg'; }} />
            </div>
            <div className="school-hero-copy">
               <h1>{title}</h1>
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
