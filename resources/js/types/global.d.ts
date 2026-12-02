import type { JSONContent } from '@tiptap/core';

declare global {
   type AiGlobalContentFormat = 'html' | 'json' | 'text';
   type AiGlobalContent = string | JSONContent | JSONContent[];

   interface AiGlobalContentResponse {
      format: AiGlobalContentFormat;
      content: AiGlobalContent;
   }

   interface Window {
      fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown };
      _fbq?: unknown;
      gtag?: (...args: unknown[]) => void;
      dataLayer?: unknown[];
   }
}

declare module '@inertiajs/core' {
   export interface InertiaConfig {
      sharedPageProps: {
         name: string;
         auth: Auth;
         sidebarOpen: boolean;
         [key: string]: unknown;
      };
   }
}

export {};
