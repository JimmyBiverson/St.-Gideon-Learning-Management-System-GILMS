function previewEmbed(src: string) {
   let url: URL;
   try { url = new URL(src); } catch { return null; }
   if (!['https:', 'http:'].includes(url.protocol)) return null;

   const host = url.hostname.replace(/^www\./, '');
   const lastSegment = url.pathname.split('/').filter(Boolean).at(-1);
   if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) {
      const id = url.searchParams.get('v') ?? lastSegment;
      return id && /^[\w-]{11}$/.test(id)
         ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1`
         : null;
   }
   if (['vimeo.com', 'player.vimeo.com'].includes(host)) {
      const id = url.pathname.match(/\/(\d+)(?:\/|$)/)?.[1];
      if (!id) return null;
      const privateHash = url.searchParams.get('h') ?? (lastSegment !== id ? lastSegment : null);
      const params = new URLSearchParams({ autoplay: '1', muted: '1', playsinline: '1' });
      if (privateHash && /^[a-z\d]+$/i.test(privateHash)) params.set('h', privateHash);
      return `https://player.vimeo.com/video/${id}?${params}`;
   }
   return null;
}

export default function CoursePreviewVideo({ url, poster }: { url: string; poster: string }) {
   const embed = previewEmbed(url);
   return embed
      ? <iframe className="size-full" title="Course video preview" src={embed} allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
           allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      : <video className="size-full" src={url} poster={poster} muted autoPlay playsInline controls />;
}
