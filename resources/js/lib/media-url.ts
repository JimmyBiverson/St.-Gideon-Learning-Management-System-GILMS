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
   return value?.trim()
      ? value.trim().replace(/^https?:\/\/(?:www\.)?gilms\.ac\.ug(?=\/(?:storage|assets)\/)/i, '')
      : fallback;
}

export function applyImageFallback(image: HTMLImageElement, fallback = '/assets/images/blank-image.jpg') {
   if (image.getAttribute('src') !== fallback) image.src = fallback;
}
