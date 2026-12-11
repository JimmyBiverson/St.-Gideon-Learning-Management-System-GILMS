import VerticalPdfPreview from '@/components/vertical-pdf-preview';

export default function ResumePdf({ src }: { src: string }) {
   const previewUrl = src.startsWith('/') ? src.replace(/\/resume\.pdf$/, '/resume-preview') : undefined;

   return (
      <section className="flex min-h-0 flex-1 flex-col">
         <div className="border-y border-border p-2">
            <a className="px-2 text-sm font-semibold underline" href={src} target="_blank" rel="noopener noreferrer">Open original PDF</a>
         </div>
         <VerticalPdfPreview src={src} jsonPreviewUrl={previewUrl} className="flex-1" />
      </section>
   );
}
