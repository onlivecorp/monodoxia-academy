import { lazy } from 'react';

/**
 * Robust wrapper around React.lazy to handle chunk loading failures
 * caused by subsequent deployments (e.g. stale client hashes).
 */
export function lazyRetry(componentImport) {
  return lazy(async () => {
    try {
      return await componentImport();
    } catch (error) {
      const errorMsg = error?.message || String(error || '');
      const isDynamicImportError =
        errorMsg.includes('Failed to fetch dynamically imported module') ||
        errorMsg.includes('Importing a module script failed') ||
        errorMsg.includes('dynamically imported module') ||
        errorMsg.includes('error loading dynamically imported module') ||
        error?.name === 'ChunkLoadError';

      if (isDynamicImportError && typeof window !== 'undefined') {
        try {
          const lastRetry = parseInt(window.sessionStorage.getItem('monodoxia_chunk_retry_at') || '0', 10);
          const now = Date.now();
          if (!lastRetry || now - lastRetry > 10000) {
            window.sessionStorage.setItem('monodoxia_chunk_retry_at', String(now));
            const url = new URL(window.location.href);
            url.searchParams.set('_t', String(now));
            window.location.replace(url.toString());
            return await new Promise((_, reject) => {
              setTimeout(() => reject(error), 4000);
            });
          }
        } catch (e) {}
      }
      throw error;
    }
  });
}
