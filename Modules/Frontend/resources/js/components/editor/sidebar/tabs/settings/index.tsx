import InputError from '@/components/input-error';
import LoadingButton from '@/components/loading-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { onFileChangePreview } from '@/lib/inertia';
import { applyImageFallback, resolveImageUrl, resolveSchoolPhoto } from '@/lib/media-url';
import { update } from '@/routes/frontend-pages';
import { Form, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useEditor } from '@/frontend/hooks/use-editor';
import {
   PAGE_SENTINEL_ELEMENT_ID,
   useTranslatableText,
} from '@/frontend/hooks/use-translatable-text';

const TranslatedPageFields = ({ page }: { page: ProjectPage }) => {
   const pageElement = {
      id: PAGE_SENTINEL_ELEMENT_ID,
      content: { page_title: page.title, page_description: page.description },
   } as unknown as EditorElement;

   const title = useTranslatableText(pageElement, 'page_title');
   const description = useTranslatableText(pageElement, 'page_description');

   return (
      <div className="space-y-5 p-5">
         <p className="text-sm text-muted-foreground">
            Translating the page title and description. Structure, banner,
            and other page settings stay tied to the default language — save
            from the toolbar above once you&apos;re done.
         </p>

         <div className="grid gap-2">
            <Label htmlFor="translated-title">Page Title</Label>
            <Input
               id="translated-title"
               value={title.value}
               onChange={(e) => title.commit(e.target.value)}
               placeholder="Page Title"
            />
         </div>

         <div className="grid gap-2">
            <Label htmlFor="translated-description">Description</Label>
            <Textarea
               id="translated-description"
               rows={6}
               value={description.value}
               onChange={(e) => description.commit(e.target.value)}
               placeholder="Page Description"
               className="min-h-[100px]"
            />
         </div>
      </div>
   );
};

const SettingsTab = () => {
   const { props } = usePage<EditorProps>();
   const { page } = props;
   const { editor } = useEditor();
   const isHome = page.type === 'home';

   const [bannerPreview, setBannerPreview] = useState('');
   const bannerUrl = bannerPreview || (isHome ? resolveSchoolPhoto(page.banner) : resolveImageUrl(page.banner));

   if (!editor.editor.isDefaultLocale) {
      return <TranslatedPageFields page={page} />;
   }

   return (
      <Form
         {...update.form({ page: page.id })}
         transform={(formData) => ({
            ...formData,
            type: page.type,
         })}
         options={{ preserveScroll: true }}
      >
         {({ errors, processing }) => (
            <div className="space-y-5 p-5">
               <div className="grid gap-2">
                  <Label htmlFor="title">
                     Page Title <span className="text-red-500">*</span>
                  </Label>

                  <Input
                     id="title"
                     name="title"
                     type="text"
                     required
                     defaultValue={page.title}
                     placeholder="Page Title"
                  />

                  <InputError message={errors.title} />
               </div>

               {isHome && (
                  <div className="grid gap-2">
                     <Label htmlFor="welcome-title">Homepage welcome title</Label>
                     <Input
                        id="welcome-title"
                        name="welcome_title"
                        maxLength={120}
                        defaultValue={page.metadata?.welcome_title ?? ''}
                        placeholder={`Welcome to ${page.title}`}
                        aria-describedby="welcome-title-help"
                     />
                     <p id="welcome-title-help" className="text-xs text-muted-foreground">
                        Appears above the opening photo and fades as visitors scroll. Leave it blank to use the page title.
                     </p>
                     <InputError message={errors.welcome_title} />
                  </div>
               )}

               <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>

                  <Textarea
                     id="description"
                     name="description"
                     rows={6}
                     defaultValue={page.description || ''}
                     placeholder="Page Description"
                     className="min-h-[100px]"
                  />

                  <InputError message={errors.description} />
               </div>

               <div className="grid gap-2">
                  <Label htmlFor="banner">{isHome ? 'Homepage background image' : 'Banner Image'}</Label>

                  <div className="relative">
                     <img
                        className="aspect-video w-full rounded-md border border-gray-200 object-cover"
                        src={bannerUrl}
                        alt="Page banner"
                        onError={(e) => applyImageFallback(e.currentTarget)}
                     />

                     <label
                        htmlFor="banner"
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-md bg-secondary px-4 py-2 text-sm font-medium text-nowrap transition-colors hover:bg-secondary/80"
                     >
                        {isHome ? 'Upload background' : 'Upload Banner'}
                     </label>
                     <input
                        hidden
                        id="banner"
                        name="banner"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(e) => onFileChangePreview(e, setBannerPreview)}
                     />
                  </div>

                  <InputError message={errors.banner} />
               </div>

               <div className="pt-3">
                  <LoadingButton
                     loading={processing}
                     type="submit"
                     className="w-full"
                  >
                     Save Changes
                  </LoadingButton>
               </div>
            </div>
         )}
      </Form>
   );
};

export default SettingsTab;
