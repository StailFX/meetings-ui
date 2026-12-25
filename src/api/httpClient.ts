import { ApiError } from './apiError';
import type { ApiClient, ApiClientOptions, RequestInitOptions } from './clientTypes';
import { errorFromResponse, toApiError } from './errorParsing';
import { executeRequest } from './fetchTransport';
import { logDebug, resolveCredentials } from './requestHelpers';

/** Общий HTTP-клиент Реплики: таймауты, русские ошибки ApiError, 401, без логирования тел. */
export function createApiClient(options: ApiClientOptions): ApiClient {
  const timeouts = options.timeoutMs ?? { read: 15000, write: 30000 };
  const credentials = options.credentials ?? resolveCredentials(options.baseUrl);
  const debugEnabled = Boolean(options.debug);
  let renewInFlight: Promise<unknown> | null = null;

  async function renewOnce(renew: () => unknown): Promise<void> {
    if (!renewInFlight) {
      renewInFlight = Promise.resolve()
        .then(() => renew())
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
    const { res, parsed } = await executeRequest(options, timeouts, credentials, method, path, body, init);

    if (!res.ok) {
      const err = errorFromResponse(res.status, parsed.json, res.headers.get('retry-after'));
      if (debugEnabled) logDebug(method, path, res.status, err.code);
      if (err.kind === 'unauthorized') {
        const renew = options.renewAnonymousSession;
        if (options.legacyAnonymousSession && renew && !retried) {
          await renewOnce(renew);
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
