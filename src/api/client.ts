import { ApiError, errorFromResponse, toApiError } from './errors';

export interface ApiClientOptions {
  baseUrl: string;
  /** Таймауты чтения/записи, мс. По умолчанию 15000 / 30000. */
  timeoutMs?: { read: number; write: number };
  /** Токен для заголовка X-Replica-Session (клиенты без cookie). */
  getSessionToken?: () => string | null | undefined;
  /** 401: хост ведёт на вход. */
  onUnauthorized?: (e: ApiError) => void;
  /** Только при REPLICA_LEGACY_SESSION: на 401 пересоздать анонимную сессию и повторить один раз. */
  legacyAnonymousSession?: boolean;
  /** Пересоздание анонимной сессии (legacy). */
  renewAnonymousSession?: () => Promise<unknown> | unknown;
  /** По умолчанию: same-origin для своего origin, include для чужого. */
  credentials?: RequestCredentials;
  /** Дополнительные заголовки на каждый запрос. */
  headers?: Record<string, string>;
  /** Подменить fetch (тесты, SSR). */
  fetch?: typeof fetch;
}

export interface RequestInitOptions<T> {
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Идемпотентный ключ: заголовок X-Request-Id. */
  requestId?: string;
  /** Runtime-валидатор ответа; бросает → bad_response. */
  parse?: (value: unknown) => T;
  headers?: Record<string, string>;
}

export interface ApiClient {
  get<T>(path: string, init?: RequestInitOptions<T>): Promise<T>;
  post<T>(path: string, body?: unknown, init?: RequestInitOptions<T>): Promise<T>;
  put<T>(path: string, body?: unknown, init?: RequestInitOptions<T>): Promise<T>;
  patch<T>(path: string, body?: unknown, init?: RequestInitOptions<T>): Promise<T>;
  delete<T>(path: string, init?: RequestInitOptions<T>): Promise<T>;
  request<T>(method: string, path: string, body?: unknown, init?: RequestInitOptions<T>): Promise<T>;
}

type AbortSignalStatics = typeof AbortSignal & {
  any?: (signals: AbortSignal[]) => AbortSignal;
  timeout?: (ms: number) => AbortSignal;
};

function timeoutSignal(ms: number): AbortSignal {
  const S = AbortSignal as AbortSignalStatics;
  if (typeof S.timeout === 'function') return S.timeout(ms);
  const c = new AbortController();
  setTimeout(() => c.abort(makeDomError('The operation timed out.', 'TimeoutError')), ms);
  return c.signal;
}

function anySignal(signals: AbortSignal[]): AbortSignal {
  const S = AbortSignal as AbortSignalStatics;
  if (typeof S.any === 'function') return S.any(signals);
  const c = new AbortController();
  for (const s of signals) {
    if (s.aborted) {
      c.abort(s.reason);
      return c.signal;
    }
    s.addEventListener('abort', () => c.abort(s.reason), { once: true });
  }
  return c.signal;
}

function makeDomError(message: string, name: string): Error {
  try {
    return new DOMException(message, name);
  } catch {
    const e = new Error(message);
    e.name = name;
    return e;
  }
}

function resolveCredentials(baseUrl: string): RequestCredentials {
  if (typeof window === 'undefined' || !window.location) return 'include';
  try {
    return new URL(baseUrl, window.location.href).origin === window.location.origin ? 'same-origin' : 'include';
  } catch {
    return 'include';
  }
}

function joinUrl(base: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

async function readBody(res: Response): Promise<{ json?: unknown; jsonError?: boolean; empty: boolean }> {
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

function logDebug(method: string, path: string, status: number, code?: string) {
  if (typeof console !== 'undefined' && typeof console.debug === 'function') {
    const p = path.split('?')[0];
    console.debug(`[replica/api] ${method} ${p} → ${status}${code ? ` (${code})` : ''}`);
  }
}

/** Общий HTTP-клиент Реплики: таймауты, русские ошибки ApiError, 401, без логирования тел. */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const timeouts = options.timeoutMs ?? { read: 15000, write: 30000 };
  const credentials = options.credentials ?? resolveCredentials(options.baseUrl);

  async function request<T>(method: string, path: string, body?: unknown, init: RequestInitOptions<T> = {}, retried = false): Promise<T> {
    const doFetch = options.fetch ?? globalThis.fetch;
    const isRead = method === 'GET' || method === 'HEAD';
    const ms = init.timeoutMs ?? (isRead ? timeouts.read : timeouts.write);
    const timer = timeoutSignal(ms);
    const signal = init.signal ? anySignal([init.signal, timer]) : timer;
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers, ...init.headers };
    const token = options.getSessionToken?.();
    if (token) headers['X-Replica-Session'] = token;
    if (init.requestId) headers['X-Request-Id'] = init.requestId;
    let payload: BodyInit | undefined;
    if (body !== undefined) {
      if (typeof FormData !== 'undefined' && body instanceof FormData) payload = body;
      else if (typeof Blob !== 'undefined' && body instanceof Blob) payload = body;
      else {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
      }
    }

    let res: Response;
    try {
      res = await doFetch(joinUrl(options.baseUrl, path), { method, headers, body: payload, signal, credentials });
    } catch (e) {
      if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
      if (timer.aborted) throw new ApiError({ kind: 'timeout', cause: e, debug: `${method} timeout ${ms}ms` });
      throw toApiError(e);
    }

    let parsed: Awaited<ReturnType<typeof readBody>>;
    try {
      parsed = await readBody(res);
    } catch (e) {
      if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
      if (timer.aborted) throw new ApiError({ kind: 'timeout', cause: e });
      throw new ApiError({ kind: res.ok ? 'bad_response' : 'server', status: res.status, cause: e });
    }

    if (!res.ok) {
      const err = errorFromResponse(res.status, parsed.json, res.headers.get('retry-after'));
      logDebug(method, path, res.status, err.code);
      if (err.kind === 'unauthorized') {
        if (options.legacyAnonymousSession && options.renewAnonymousSession && !retried) {
          await options.renewAnonymousSession();
          return request<T>(method, path, body, init, true);
        }
        options.onUnauthorized?.(err);
      }
      throw err;
    }

    if (parsed.jsonError) {
      logDebug(method, path, res.status, 'bad_json');
      throw new ApiError({ kind: 'bad_response', status: res.status, debug: 'invalid JSON' });
    }
    const value = parsed.empty ? undefined : parsed.json;
    if (!init.parse) return value as T;
    try {
      return init.parse(value);
    } catch (e) {
      logDebug(method, path, res.status, 'bad_shape');
      throw new ApiError({ kind: 'bad_response', status: res.status, cause: e, debug: 'response validation failed' });
    }
  }

  return {
    request: (m, p, b, i) => request(m.toUpperCase(), p, b, i),
    get: (p, i) => request('GET', p, undefined, i),
    post: (p, b, i) => request('POST', p, b, i),
    put: (p, b, i) => request('PUT', p, b, i),
    patch: (p, b, i) => request('PATCH', p, b, i),
    delete: (p, i) => request('DELETE', p, undefined, i),
  };
}
