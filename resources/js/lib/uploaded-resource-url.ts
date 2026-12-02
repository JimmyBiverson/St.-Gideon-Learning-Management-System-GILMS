/** Resolve locally uploaded lessons independently of the player route and upload host. */
export function uploadedResourceUrl(value: string | null | undefined): string {
   const source = value?.trim() ?? '';
   if (/^(?:\.\/)?lessons\//.test(source)) {
      return '/storage/' + source.replace(/^\.\//, '');
   }
   if (/^(?:\.\/)?storage\//.test(source)) {
      return '/' + source.replace(/^\.\//, '');
   }
   if (/^https?:\/\//i.test(source)) {
      try {
         const parsed = new URL(source);
         const oldLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)
            || (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname) && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(parsed.hostname));
         if (oldLocalHost && parsed.pathname.startsWith('/storage/lessons/')) {
            return parsed.pathname + parsed.search + parsed.hash;
         }
      } catch {
         return source;
      }
   }
   return source;
}
