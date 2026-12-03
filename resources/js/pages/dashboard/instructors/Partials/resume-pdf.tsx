import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Button } from '@/components/ui/button';

export default function ResumePdf({ src }: { src: string }) {
   const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
   const [page, setPage] = useState(1);
   const [error, setError] = useState('');
   const [painted, setPainted] = useState(false);
   const container = useRef<HTMLDivElement>(null);
   const canvas = useRef<HTMLCanvasElement>(null);
   const [width, setWidth] = useState(0);

   useEffect(() => {
      const element = container.current;
      if (!element) return;
      const observer = new ResizeObserver(() => setWidth(element.clientWidth));
      observer.observe(element);
      return () => observer.disconnect();
   }, []);

   useEffect(() => {
      let active = true;
      const controller = new AbortController();
      let task: ReturnType<typeof import('pdfjs-dist').getDocument> | undefined;
      setError('');
      setPdf(null);
      setPage(1);
      setPainted(false);
      const open = async () => {
         const [renderer, response] = await Promise.all([
            import('pdfjs-dist'),
            fetch(src.startsWith('/') ? src.replace(/\/resume\.pdf$/, '/resume-preview') : src, {
               signal: controller.signal,
               credentials: 'same-origin',
               headers: { Accept: 'application/json' },
            }),
         ]);
         if (!response.ok) throw new Error('Document request failed');
         const data = response.headers.get('content-type')?.includes('application/json')
            ? Uint8Array.from(atob((await response.json()).pdf), character => character.charCodeAt(0))
            : new Uint8Array(await response.arrayBuffer());
         if (!active) return;
         renderer.GlobalWorkerOptions.workerSrc = workerUrl;
         task = renderer.getDocument({ data, isEvalSupported: false });
         const document = await task.promise;
         if (active) setPdf(document);
      };
      void open().catch(() => {
         if (active) setError('This résumé could not be opened. Check the original file or ask the applicant to upload a replacement.');
      });
      return () => { active = false; controller.abort(); void task?.destroy(); };
   }, [src]);

   useEffect(() => {
      if (!pdf || !width || !canvas.current) return;
      const element = canvas.current;
      let active = true;
      let rendering: RenderTask | undefined;
      setPainted(false);
      const paint = async () => {
         const sheet = await pdf.getPage(page);
         if (!active) return;
         const unit = sheet.getViewport({ scale: 1 });
         const scale = Math.min(width, 1000) / unit.width;
         const viewport = sheet.getViewport({ scale: scale * Math.min(window.devicePixelRatio || 1, 2) });
         element.width = Math.ceil(viewport.width);
         element.height = Math.ceil(viewport.height);
         rendering = sheet.render({ canvas: element, viewport });
         await rendering.promise;
         if (active) setPainted(true);
      };
      void paint().catch(() => { if (active) setError('This page could not be displayed. Open the original PDF to read it.'); });
      return () => { active = false; rendering?.cancel(); };
   }, [pdf, page, width]);

   return (
      <section className="flex min-h-0 flex-1 flex-col">
         <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border p-2">
            <div className="flex items-center gap-2">
               <Button type="button" size="sm" variant="outline" disabled={!pdf || page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
               {pdf && <span className="text-sm" aria-live="polite">{page} / {pdf.numPages}</span>}
               <Button type="button" size="sm" variant="outline" disabled={!pdf || page >= pdf.numPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
            <a className="px-2 text-sm font-semibold underline" href={src} target="_blank" rel="noopener noreferrer">Open original PDF</a>
         </div>
         <div className="min-h-0 flex-1 overflow-auto bg-muted p-3">
            <div ref={container} className="mx-auto max-w-4xl">
               {error ? <p role="alert" className="p-4">{error}</p> : <>
                  {!painted && <p role="status">Loading résumé…</p>}
                  <canvas ref={canvas} aria-label={`Résumé page ${page}`} className="block h-auto w-full bg-white shadow" />
               </>}
            </div>
         </div>
      </section>
   );
}
