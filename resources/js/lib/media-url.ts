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
