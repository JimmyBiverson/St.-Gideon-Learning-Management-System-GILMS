import { useEffect, useRef, useState } from 'react';
import { trackPlaybackCoverage } from '@/lib/playback-coverage';

export default function BunnyLessonPlayer({
   src,
   title,
   onComplete,
}: {
   src: string;
   title: string;
   onComplete: (playback: { played: number; duration: number }) => void;
}) {
   const frame = useRef<HTMLIFrameElement>(null);
   const callback = useRef(onComplete);
   const [coverage] = useState(trackPlaybackCoverage);
   useEffect(() => { callback.current = onComplete; }, [onComplete]);

   useEffect(() => {
      if (!src || !frame.current) return;
      const element = frame.current;
      const origin = new URL(src, window.location.href).origin;
      let duration = 0;
      coverage.resetSample();
      const subscribe = () => {
         for (const event of ['timeupdate', 'seeked', 'ended']) {
            element.contentWindow?.postMessage(JSON.stringify({
               context: 'player.js', version: '0.0.11', method: 'addEventListener',
               value: event, listener: `gilms-${event}`,
            }), origin);
         }
      };
      const onMessage = (message: MessageEvent) => {
         if (message.source !== element.contentWindow || message.origin !== origin) return;
         let payload = message.data;
         if (typeof payload === 'string') {
            try { payload = JSON.parse(payload); } catch { return; }
         }
         if (payload?.context !== 'player.js') return;
         if (payload.event === 'ready') subscribe();
         if (payload.event === 'seeked') coverage.resetSample();
         if (payload.event === 'timeupdate') {
            duration = Number(payload.value?.duration) || duration;
            coverage.sample(Number(payload.value?.seconds));
         }
         if (payload.event === 'ended' && duration > 0) {
            coverage.sample(duration);
            callback.current({ duration, played: coverage.played() });
         }
      };
      window.addEventListener('message', onMessage);
      element.addEventListener('load', subscribe);
      subscribe();
      return () => {
         window.removeEventListener('message', onMessage);
         element.removeEventListener('load', subscribe);
      };
   }, [src, coverage]);

   return (
      <iframe ref={frame} src={src} title={title} loading="lazy"
         allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
         allowFullScreen className="aspect-video w-full" />
   );
}
