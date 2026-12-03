import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

function ResumePage({ pdf, number, width }: { pdf: PDFDocumentProxy; number: number; width: number }) {
   const canvas = useRef<HTMLCanvasElement>(null);
   const [nearby, setNearby] = useState(false);
   const [ratio, setRatio] = useState(210 / 297);
   const [error, setError] = useState(false);

   useEffect(() => {
      const element = canvas.current;
      if (!element) return;
      const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), {
         root: element.closest('[data-resume-scroll]'),
         rootMargin: '600px 0px',
      });
      observer.observe(element);
      return () => observer.disconnect();
   }, []);

   useEffect(() => {
      const element = canvas.current;
      if (!nearby || !width || !element) return;
      let active = true;
      let rendering: RenderTask | undefined;
      const paint = async () => {
         const page = await pdf.getPage(number);
         if (!active) return;
         const natural = page.getViewport({ scale: 1 });
         setRatio(natural.width / natural.height);
         const pixelWidth = Math.min(width * (window.devicePixelRatio || 1), 1600);
         const scale = Math.min(pixelWidth / natural.width, 2400 / natural.height);
         const viewport = page.getViewport({ scale });
         element.width = Math.ceil(viewport.width);
         element.height = Math.ceil(viewport.height);
         rendering = page.render({ canvas: element, viewport });
         await rendering.promise;
      };
      void paint().catch(() => { if (active) setError(true); });
      return () => {
         active = false;
         rendering?.cancel();
         element.width = element.height = 1;
      };
   }, [pdf, number, width, nearby]);

   return (
      <figure className="relative bg-white shadow" style={{ aspectRatio: ratio }}>
         <canvas ref={canvas} aria-label={`Résumé page ${number}`} className="absolute inset-0 block size-full" />
         {error && <p role="alert" className="absolute inset-x-0 top-0 bg-background p-4">Page {number} could not be displayed. Open the original PDF to read it.</p>}
      </figure>
   );
}

export default function ResumePdf({ src }: { src: string }) {
   const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
   const [error, setError] = useState('');
   const container = useRef<HTMLDivElement>(null);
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

   return (
      <section className="flex min-h-0 flex-1 flex-col">
         <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border p-2">
            {pdf && <span className="px-2 text-sm">{pdf.numPages} {pdf.numPages === 1 ? 'page' : 'pages'}</span>}
            <a className="px-2 text-sm font-semibold underline" href={src} target="_blank" rel="noopener noreferrer">Open original PDF</a>
         </div>
         <div data-resume-scroll tabIndex={0} aria-label="Résumé pages" className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-muted p-3">
            <div ref={container} className="mx-auto max-w-4xl space-y-4">
               {error ? <p role="alert" className="p-4">{error}</p> : pdf
                  ? Array.from({ length: pdf.numPages }, (_, index) => (
                     <ResumePage key={index} pdf={pdf} number={index + 1} width={width} />
                  ))
                  : <p role="status">Loading résumé…</p>}
            </div>
         </div>
      </section>
   );
}
