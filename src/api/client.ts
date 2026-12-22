import { ApiError, errorFromResponse, toApiError } from './errors';
import { joinUrl, logDebug, preparePayload, readBody, resolveCredentials } from './requestHelpers';
import { anySignal, timeoutSignal } from './signals';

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
  /** Логировать коды ошибок через console.debug (по умолчанию true). */
  debug?: boolean;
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

/** Общий HTTP-клиент Реплики: таймауты, русские ошибки ApiError, 401, без логирования тел. */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const timeouts = options.timeoutMs ?? { read: 15000, write: 30000 };
  const credentials = options.credentials ?? resolveCredentials(options.baseUrl);
  const debugEnabled = options.debug !== false;
  let renewInFlight: Promise<unknown> | null = null;

  async function renewOnce(): Promise<void> {
    if (!renewInFlight) {
      renewInFlight = Promise.resolve()
        .then(() => options.renewAnonymousSession!())
        .finally(() => {
          renewInFlight = null;
        });
    }
    try {
      await renewInFlight;
    } catch (e) {
      throw toApiError(e);
    }
  }

  async function request<T>(method: string, path: string, body?: unknown, init: RequestInitOptions<T> = {}, retried = false): Promise<T> {
    const doFetch = options.fetch ?? globalThis.fetch;
    const isRead = method === 'GET' || method === 'HEAD';
    const ms = init.timeoutMs ?? (isRead ? timeouts.read : timeouts.write);
    const timer = timeoutSignal(ms);
    const combined = init.signal ? anySignal([init.signal, timer.signal]) : null;
    const signal = combined ? combined.signal : timer.signal;
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers, ...init.headers };
    const token = options.getSessionToken?.();
    if (token) headers['X-Replica-Session'] = token;
    if (init.requestId) headers['X-Request-Id'] = init.requestId;
    const payload = preparePayload(headers, body);

    let res: Response;
    let parsed: Awaited<ReturnType<typeof readBody>>;
    try {
      try {
        res = await doFetch(joinUrl(options.baseUrl, path), { method, headers, body: payload, signal, credentials });
      } catch (e) {
        if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
        if (timer.signal.aborted) throw new ApiError({ kind: 'timeout', cause: e, debug: `${method} timeout ${ms}ms` });
        throw toApiError(e);
      }

      try {
        parsed = await readBody(res);
      } catch (e) {
        if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
        if (timer.signal.aborted) throw new ApiError({ kind: 'timeout', cause: e });
        throw new ApiError({ kind: res.ok ? 'bad_response' : 'server', status: res.status, cause: e });
      }
    } finally {
      combined?.cleanup();
      timer.cleanup();
    }

    if (!res.ok) {
      const err = errorFromResponse(res.status, parsed.json, res.headers.get('retry-after'));
      if (debugEnabled) logDebug(method, path, res.status, err.code);
      if (err.kind === 'unauthorized') {
        if (options.legacyAnonymousSession && options.renewAnonymousSession && !retried) {
          await renewOnce();
          return request<T>(method, path, body, init, true);
        }
        options.onUnauthorized?.(err);
      }
      throw err;
    }

    if (parsed.jsonError) {
      if (debugEnabled) logDebug(method, path, res.status, 'bad_json');
      throw new ApiError({ kind: 'bad_response', status: res.status, debug: 'invalid JSON' });
    }
    const value = parsed.empty ? undefined : parsed.json;
    if (!init.parse) return value as T;
    try {
      return init.parse(value);
    } catch (e) {
      if (debugEnabled) logDebug(method, path, res.status, 'bad_shape');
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
