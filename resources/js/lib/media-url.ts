export function resolveMediaUrl(value: string | null | undefined): string {
   const mediaUrl = value?.trim();

   if (!mediaUrl) {
      return '';
   }

   if (
      /^(?:https?:)?\/\//i.test(mediaUrl) ||
      /^(?:data|blob):/i.test(mediaUrl)
   ) {
      return mediaUrl;
   }

   if (mediaUrl.startsWith('/')) {
      return mediaUrl;
   }

   return `/storage/${mediaUrl.replace(/^storage\/+/, '')}`;
}

export function resolveLearningResourceUrl(value: string): string {
   // Imported course and exam resources can still point at the hosted copy
   // of the same installation when testers are signed in to the LAN copy.
   return value.replace(/^https?:\/\/(?:www\.)?gilms\.ac\.ug(?=\/storage\/lessons\/)/i, '');
}

export function resolveImageUrl(value: string | null | undefined, fallback = '/assets/images/blank-image.jpg'): string {
   const url = value?.trim();
   if (!url) return fallback;

   return url
      .replace(/^https?:\/\/(?:www\.)?gilms\.ac\.ug(?=\/(?:storage|assets)\/)/i, '')
      .replace(/^\/?assets\/images\/(hero-image[235678]\.png)$/i, '/assets/logos/$1')
      .replace(/^\/?(assets|storage)\//, '/$1/');
}

export function resolveSchoolPhoto(value?: string | null, fallback = '/assets/images/students-1.jpg'): string {
   const url = resolveImageUrl(value, fallback);
   // These two imported banners belong to the original GILMS installation.
   return /^\/storage\/(?:13|14)\/St\.-Gideon-hero-image\.png$/i.test(url)
      ? '/assets/images/st-gideon-campus.jpg'
      : url;
}

export function applyImageFallback(image: HTMLImageElement, fallback = '/assets/images/blank-image.jpg') {
   if (image.getAttribute('src') !== fallback) image.src = fallback;
}
