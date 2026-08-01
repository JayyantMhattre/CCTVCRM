/**
 * Correlation ID helpers — aligned with backend X-Correlation-Id middleware.
 */

export const CORRELATION_HEADER = 'X-Correlation-Id';

let lastCorrelationId: string | null = null;

/**
 * Creates a correlation id. Prefers crypto.randomUUID (HTTPS / secure contexts);
 * falls back when the site is served over plain HTTP (randomUUID is unavailable).
 */
export function createCorrelationId(): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined;
  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID().replace(/-/g, '');
  }

  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.replace(
    /\./g,
    '',
  );
}

export function getLastCorrelationId(): string | null {
  return lastCorrelationId;
}

export function setLastCorrelationId(id: string | null): void {
  lastCorrelationId = id;
}

export function readCorrelationIdFromHeaders(
  headers: Record<string, unknown> | undefined,
): string | null {
  if (!headers) return null;
  const value =
    headers[CORRELATION_HEADER] ??
    headers[CORRELATION_HEADER.toLowerCase()] ??
    headers['x-correlation-id'];
  if (typeof value === 'string' && value.length > 0) return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return null;
}
