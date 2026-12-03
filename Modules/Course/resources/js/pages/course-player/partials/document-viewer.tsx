import { usePage } from '@inertiajs/react';
import { AlertCircle, Download, ExternalLink } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { useMemo } from 'react';
import WordPreview from './word-preview';
import { resolveLearningResourceUrl } from '@/lib/media-url';

interface Props extends HTMLAttributes<HTMLDivElement> {
   src: string;
   fileName?: string;
}

type DocumentType = 'pdf' | 'office' | 'image' | 'text' | 'unsupported';

const DocumentViewer = ({ src, fileName, className, ...props }: Props) => {
   src = resolveLearningResourceUrl(src);
   const { props: pageProps } = usePage<SharedData>();
   const { translate } = pageProps;
   const { frontend } = translate;
   const documentInfo = useMemo(() => {
      const getFileExtension = (url: string): string => {
         const urlWithoutQuery = url.split('?')[0];
         const extension =
            urlWithoutQuery.split('.').pop()?.toLowerCase() || '';

         return extension;
      };

      const getDocumentType = (extension: string): DocumentType => {
         const pdfFormats = ['pdf'];
         const officeFormats = [
            'doc',
            'docx',
            'xls',
            'xlsx',
            'ppt',
            'pptx',
            'odt',
            'ods',
            'odp',
         ];
         const imageFormats = [
            'jpg',
            'jpeg',
            'png',
            'gif',
            'bmp',
            'webp',
            'svg',
         ];
         const textFormats = ['txt', 'rtf', 'csv'];

         if (pdfFormats.includes(extension)) {
            return 'pdf';
         }

         if (officeFormats.includes(extension)) {
            return 'office';
         }

         if (imageFormats.includes(extension)) {
            return 'image';
         }

         if (textFormats.includes(extension)) {
            return 'text';
         }

         return 'unsupported';
      };

      const extension = getFileExtension(fileName || src);
      const type = getDocumentType(extension);

      return { extension, type };
   }, [src, fileName]);

   const renderDocument = () => {
      const baseClassName =
         'h-full max-h-[calc(100vh-60px)] min-h-[80vh] w-full';

      switch (documentInfo.type) {
         case 'pdf':
            return (
               <iframe
                  src={src}
                  width="100%"
                  height="100%"
                  allowFullScreen
                  title={frontend.pdf_document}
                  className={baseClassName}
               />
            );

         case 'office': {
            if (documentInfo.extension === 'docx') return <WordPreview src={src} downloadLabel={frontend.download_document} />;
            return (
               <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
                  <AlertCircle className="size-12 text-muted-foreground" />
                  <div className="max-w-lg space-y-2">
                     <h3 className="text-lg font-medium">
                        {frontend.download_document}
                     </h3>
                     <p className="text-sm text-muted-foreground">
                        {frontend.document_format_cannot_be_previewed.replace(
                           '{extension}',
                           documentInfo.extension,
                        )}
                     </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                     <a
                        href={src}
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
                        download={fileName}
                     >
                        <Download className="size-4" />
                        {frontend.download}
                     </a>
                     <a
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md border px-4 py-2 transition-colors hover:bg-muted"
                     >
                        <ExternalLink className="size-4" />
                        {frontend.open_in_new_tab_button}
                     </a>
                  </div>
               </div>
            );
         }

         case 'image':
            return (
               <div className="flex h-full items-center justify-center bg-gray-50">
                  <img
                     src={src}
                     alt={fileName || frontend.document}
                     className="max-h-full max-w-full object-contain"
                  />
               </div>
            );

         case 'text':
            return (
               <iframe
                  src={src}
                  width="100%"
                  height="100%"
                  title={frontend.text_document}
                  className={baseClassName}
               />
            );

         default:
            return (
               <div className="flex h-full flex-col items-center justify-center bg-gray-50 text-muted-foreground">
                  <AlertCircle className="mb-4 h-16 w-16 text-gray-400" />
                  <h3 className="mb-2 text-lg font-medium">
                     {frontend.unsupported_document_format}
                  </h3>
                  <p className="mb-6 max-w-md text-center text-sm">
                     {frontend.document_format_cannot_be_previewed.replace(
                        '{extension}',
                        documentInfo.extension,
                     )}
                  </p>
                  <div className="flex gap-3">
                     <a
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
                     >
                        <ExternalLink className="h-4 w-4" />
                        {frontend.open_in_new_tab_button}
                     </a>
                     <a
                        href={src}
                        download={fileName}
                        className="inline-flex items-center gap-2 rounded-md bg-gray-600 px-4 py-2 text-white transition-colors hover:bg-gray-700"
                     >
                        <Download className="h-4 w-4" />
                        {frontend.download}
                     </a>
                  </div>
               </div>
            );
      }
   };

   return (
      <div className={`h-full ${className || ''}`} {...props}>
         {src && <div className="flex flex-wrap gap-4 border-b bg-background px-4 py-2 text-sm">
            <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
               <ExternalLink className="size-4" /> {frontend.open_in_new_tab_button}
            </a>
            <a href={src.startsWith('/lessons/') ? `${src}?download=1` : src} download={fileName || true} className="inline-flex items-center gap-1 underline">
               <Download className="size-4" /> {frontend.download}
            </a>
         </div>}
         {renderDocument()}
      </div>
   );
};

export default DocumentViewer;
