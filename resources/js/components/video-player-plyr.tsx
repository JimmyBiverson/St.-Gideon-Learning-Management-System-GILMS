import { useEffect, useMemo, useRef, useState } from 'react';
import { Plyr, type APITypes, type PlyrOptions, type PlyrSource } from 'plyr-react';
import { trackPlaybackCoverage } from '@/lib/playback-coverage';
import 'plyr-react/plyr.css';

interface Props {
   source: {
      type: 'video' | 'audio';
      sources: Array<{
         src: string;
         type?: string;
         provider?: 'youtube' | 'vimeo' | 'html5';
      }>;
   };
   translate?: any;
   onComplete?: (playback: { duration: number; played: number }) => void;
}

const plyrOptions: PlyrOptions = {
      controls: [
         'play-large',
         'play',
         'progress',
         'current-time',
         'duration',
         'mute',
         'volume',
         'settings',
         'fullscreen',
      ],
      settings: ['quality', 'speed'],
      speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
      resetOnEnd: false,
      keyboard: { focused: true, global: true },
      displayDuration: true,
      tooltips: { controls: true, seek: true },
      i18n: {
         restart: 'Restart',
         rewind: 'Rewind {seektime}s',
         play: 'Play',
         pause: 'Pause',
         forward: 'Forward {seektime}s',
         played: 'Played',
         buffered: 'Buffered',
         currentTime: 'Current time',
         duration: 'Duration',
         volume: 'Volume',
         toggleMute: 'Toggle Mute',
         toggleCaptions: 'Toggle Captions',
         toggleFullscreen: 'Toggle Fullscreen',
      },
};

const VideoPlayer = ({ source, translate, onComplete }: Props) => {
   const api = useRef<APITypes>(null);
   const [coverage] = useState(trackPlaybackCoverage);
   const callback = useRef(onComplete);
   useEffect(() => { callback.current = onComplete; }, [onComplete]);
   const { src, type, provider } = source.sources[0] ?? {};
   const mediaType = source.type;
   const processedSource = useMemo<PlyrSource | null>(() => {

      if (!src) {
         return null;
      }

      let url: URL | undefined;
      try { url = new URL(src); } catch {}
      const host = url?.hostname.replace(/^www\./, '');
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
         const id = url?.pathname.match(/\/(\d+)(?:\/|$)/)?.[1];
         return id ? { type: 'video', sources: [{ src: id, provider: 'vimeo' }] } : null;
      }
      const isYouTube = host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com';

      if (!isYouTube) {
         return { type: mediaType, sources: [{ src, type, provider }] };
      }

      // Extract video ID from YouTube URL
      const getYouTubeId = (url: string) => {
         const parsed = new URL(url);
         const candidate = parsed.searchParams.get('v') ?? parsed.pathname.split('/').filter(Boolean).at(-1);
         return candidate && /^[\w-]{11}$/.test(candidate) ? candidate : null;
      };

      const videoId = getYouTubeId(src);

      if (!videoId) {
         return null;
      }

      return {
         type: 'video' as const,
         sources: [
            {
               src: videoId,
               provider: 'youtube' as const,
            },
         ],
      };
   }, [src, type, provider, mediaType]);

   useEffect(() => {
      const player = api.current?.plyr;
      if (!player?.on) return;
      const sample = () => {
         if (callback.current) coverage.sample(player.currentTime);
      };
      const finished = () => {
         sample();
         if (Number.isFinite(player.duration)) callback.current?.({ played: coverage.played(), duration: player.duration });
      };
      player.on('timeupdate', sample);
      player.on('seeking', coverage.resetSample);
      player.on('ended', finished);
      return () => {
         player.off('timeupdate', sample);
         player.off('seeking', coverage.resetSample);
         player.off('ended', finished);
      };
   }, [processedSource, coverage]);

   if (!processedSource) {
      return (
         <div className="flex h-full items-center justify-center">
            <p>
               {translate?.frontend?.no_video_available || 'No video available'}
            </p>
         </div>
      );
   }

   return <Plyr ref={api} options={plyrOptions} source={processedSource} />;
};

export default VideoPlayer;
