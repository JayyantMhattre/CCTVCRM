/**
 * Resolves the HTTP base URL for the shared API client.
 *
 * Development (browser): calls the API on the same hostname as the SPA with
 * port 8080 (Docker maps ashraak-api to the host). This avoids the Vite dev
 * proxy, which is unreliable on Windows + Docker Desktop.
 *
 * Production: uses the baked-in VITE_API_BASE_URL.
 */
export function resolveApiBaseUrl(): string {
  if (import.meta.env.PROD) {
    return import.meta.env.VITE_API_BASE_URL ?? '';
  }

  if (typeof window === 'undefined') {
    return '';
  }

  const port = import.meta.env.VITE_API_PORT ?? '8080';
  return `${window.location.protocol}//${window.location.hostname}:${port}`;
}
