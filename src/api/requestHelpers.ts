export function hasHeader(headers: Record<string, string>, name: string): boolean {
  const target = name.toLowerCase();
  return Object.keys(headers).some((k) => k.toLowerCase() === target);
}

export function isRawBody(body: unknown): body is BodyInit {
  if (typeof body === 'string') return true;
  if (typeof FormData !== 'undefined' && body instanceof FormData) return true;
  if (typeof Blob !== 'undefined' && body instanceof Blob) return true;
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) return true;
  if (typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer) return true;
  if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(body)) return true;
  return false;
}

export function resolveCredentials(baseUrl: string): RequestCredentials {
  if (typeof window === 'undefined' || !window.location) return 'include';
  try {
    return new URL(baseUrl, window.location.href).origin === window.location.origin ? 'same-origin' : 'include';
  } catch {
    return 'include';
  }
}

export function joinUrl(base: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

export async function readBody(res: Response): Promise<{ json?: unknown; jsonError?: boolean; empty: boolean }> {
  const text = await res.text();
  if (!text) return { empty: true };
  const type = res.headers.get('content-type') ?? '';
  const looksJson = type.includes('json') || /^[\s]*[[{"]/.test(text);
  if (!looksJson) return { empty: false, jsonError: true };
  try {
    return { json: JSON.parse(text), empty: false };
  } catch {
    return { jsonError: true, empty: false };
  }
}

export function logDebug(method: string, path: string, status: number, code?: string) {
  if (typeof console !== 'undefined' && typeof console.debug === 'function') {
    const p = path.split('?')[0];
    console.debug(`[replica/api] ${method} ${p} → ${status}${code ? ` (${code})` : ''}`);
  }
}

export function preparePayload(headers: Record<string, string>, body: unknown): BodyInit | undefined {
  if (body === undefined) return undefined;
  if (isRawBody(body)) return body;
  if (!hasHeader(headers, 'content-type')) headers['Content-Type'] = 'application/json';
  return JSON.stringify(body);
}
