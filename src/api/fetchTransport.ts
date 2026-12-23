import { ApiError } from './apiError';
import { toApiError } from './errorParsing';
import { joinUrl, preparePayload, readBody } from './requestHelpers';
import { anySignal, timeoutSignal } from './signals';
import type { ApiClientOptions, RequestInitOptions } from './clientTypes';

export interface TransportResult {
  res: Response;
  parsed: Awaited<ReturnType<typeof readBody>>;
}

export async function executeRequest<T>(
  options: ApiClientOptions,
  timeouts: { read: number; write: number },
  credentials: RequestCredentials,
  method: string,
  path: string,
  body: unknown,
  init: RequestInitOptions<T>,
): Promise<TransportResult> {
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

  try {
    let res: Response;
    try {
      res = await doFetch(joinUrl(options.baseUrl, path), { method, headers, body: payload, signal, credentials });
    } catch (e) {
      if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
      if (timer.signal.aborted) throw new ApiError({ kind: 'timeout', cause: e, debug: `${method} timeout ${ms}ms` });
      throw toApiError(e);
    }

    try {
      const parsed = await readBody(res);
      return { res, parsed };
    } catch (e) {
      if (init.signal?.aborted) throw new ApiError({ kind: 'aborted', cause: e });
      if (timer.signal.aborted) throw new ApiError({ kind: 'timeout', cause: e });
      throw new ApiError({ kind: res.ok ? 'bad_response' : 'server', status: res.status, cause: e });
    }
  } finally {
    combined?.cleanup();
    timer.cleanup();
  }
}
