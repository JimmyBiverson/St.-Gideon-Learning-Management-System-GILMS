import courseLanguages from '@/data/course-languages';
import { applyImageFallback, resolveImageUrl, resolveMediaUrl } from '@/lib/media-url';
import { secondsToDuration, systemCurrency } from '@/lib/utils';
import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
   BarChart3,
   Calendar,
   Clock,
   Languages,
   Mail,
   Play,
   Users,
} from 'lucide-react';
import EnrollOrPlayerButton from './course-player-button';
import CoursePreviewVideo from './course-preview-video';

const CoursePreview = () => {
   const { course, courseLevelLabels, system, translate } = usePage<CourseDetailsProps>().props;
   const [hovering, setHovering] = useState(false);
   const [playing, setPlaying] = useState(false);
   const previewUrl = resolveMediaUrl(resolveImageUrl(course.preview, ''));
   const poster = resolveImageUrl(course.thumbnail || course.banner);
   const showPreview = Boolean(previewUrl && (hovering || playing));
   const { frontend } = translate;
   const { amount } = systemCurrency(system.fields['selling_currency']);
   const courseLanguage = courseLanguages.find(
      (language) => language.value === course.language,
   );

   return (
      <div className="sticky top-24 space-y-5 rounded-lg border bg-card p-5 shadow">
         <div className="space-y-4">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-black"
               onPointerEnter={event => {
                  if (event.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setHovering(true);
               }}
               onPointerLeave={() => setHovering(false)}
            >
               {showPreview ? <CoursePreviewVideo url={previewUrl} poster={poster} /> : <img
                  className="h-full w-full object-cover"
                  src={poster}
                  onError={event => applyImageFallback(event.currentTarget)}
                  alt=""
               />}

               {previewUrl && !showPreview && (
                  <button type="button" aria-label="Play course preview" onClick={() => setPlaying(true)}
                     className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/70 p-4 text-white">
                     <Play aria-hidden="true" className="h-6 w-6" />
                  </button>
               )}
            </div>
            {showPreview && <div className="flex flex-wrap gap-3 text-sm">
               {playing && <button type="button" className="text-primary underline" onClick={() => { setPlaying(false); setHovering(false); }}>Show preview image</button>}
               {/^https?:\/\//i.test(previewUrl) && <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">Open video at its source</a>}
            </div>}

            <h2 className="text-4xl font-bold capitalize">
               {course.pricing_type === 'free' ? (
                  course.pricing_type
               ) : course.discount ? (
                  <>
                     <span className="font-semibold">
                        {amount(course.discount_price as number)}
                     </span>
                     <span className="ml-2 text-base font-medium text-muted-foreground line-through">
                        {amount(course.price)}
                     </span>
                  </>
               ) : (
                  <>
                     <span className="font-semibold">
                        {amount(course.price)}
                     </span>
                  </>
               )}
            </h2>

            <EnrollOrPlayerButton />
         </div>

         <div className="space-y-4 pt-5">
            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {frontend.students}
               </span>
               <span>{course.enrollments_count || 0}</span>
            </div>

            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <Languages className="h-5 w-5" />
                  {frontend.language}
               </span>
               <span>{courseLanguage?.label}</span>
            </div>

            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {frontend.duration}
               </span>
               <span>
                  {secondsToDuration(course.lessons_duration as null | number)}
               </span>
            </div>

            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  {frontend.level}
               </span>
               <span>{courseLevelLabels?.[course.level] ?? course.level}</span>
            </div>

            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {frontend.expiry_period}
               </span>
               <span className="capitalize">
                  {course.expiry_type === 'lifetime'
                     ? 'lifetime'
                     : course?.expiry_duration}
               </span>
            </div>

            <div className="flex items-center justify-between">
               <span className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  {frontend.certificate_included}
               </span>
               <span>Yes</span>
            </div>
         </div>
      </div>
   );
};

export default CoursePreview;
