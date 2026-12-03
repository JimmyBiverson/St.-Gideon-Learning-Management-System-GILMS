import { useEffect, useState } from 'react';

export default function WordPreview({ src, downloadLabel }: { src: string; downloadLabel: string }) {
   const [paragraphs, setParagraphs] = useState<string[] | null>(null);
   useEffect(() => {
      const controller = new AbortController();
      setParagraphs(null);
      const load = async () => {
         const response = await fetch(src, { signal: controller.signal });
         if (!response.ok || Number(response.headers.get('content-length')) > 12 * 1024 * 1024) throw Error();
         const data = await response.arrayBuffer();
         if (data.byteLength > 12 * 1024 * 1024) throw Error();
         const { unzipSync, strFromU8 } = await import('fflate');
         const xml = unzipSync(new Uint8Array(data), {
            filter: entry => entry.name === 'word/document.xml' && entry.originalSize <= 4 * 1024 * 1024,
         })['word/document.xml'];
         if (!xml) throw Error();
         const document = new DOMParser().parseFromString(strFromU8(xml), 'application/xml');
         const text = Array.from(document.getElementsByTagNameNS('*', 'p'), paragraph =>
            Array.from(paragraph.getElementsByTagNameNS('*', 't'), node => node.textContent).join(''),
         ).filter(Boolean);
         if (!controller.signal.aborted) setParagraphs(text);
      };
      void load().catch(() => { if (!controller.signal.aborted) setParagraphs([]); });
      return () => controller.abort();
   }, [src]);

   return (
      <section className="mx-auto max-w-3xl space-y-3 p-6">
         <a className="font-semibold text-primary underline" href={src} download>{downloadLabel}</a>
         {paragraphs === null ? <p role="status">Loading document…</p> : paragraphs.length
            ? paragraphs.map((text, index) => <p key={index} className="whitespace-pre-wrap break-words">{text}</p>)
            : <p>Download the original to view this document.</p>}
      </section>
   );
}
