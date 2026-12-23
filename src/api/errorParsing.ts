import { formatSeconds, kindForStatus } from './errorMessages';
import { ApiError } from './apiError';

const UNSAFE_DETAIL = /https?:|traceback|\bat\s+\S+\s*\(|File "|Exception|Error:|<\/?[a-z]/i;

/** detail сервера берётся только если это короткая строка без URL/трейсбэка/HTML. */
export function safeDetail(detail: unknown): string | undefined {
  if (typeof detail !== 'string') return undefined;
  const s = detail.trim();
  if (!s || s.length > 300 || UNSAFE_DETAIL.test(s)) return undefined;
  return s;
}

/** Retry-After: секунды или HTTP-дата. */
export function parseRetryAfter(header: string | null | undefined, now: number = Date.now()): number | undefined {
  if (!header) return undefined;
  const n = Number(header);
  if (Number.isFinite(n) && n >= 0) return n;
  const at = Date.parse(header);
  if (Number.isNaN(at)) return undefined;
  return Math.max(0, Math.round((at - now) / 1000));
}

function normalizeFields(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const text = safeDetail(v);
    if (text) out[k] = text;
  }
  return Object.keys(out).length ? out : undefined;
}

/** Собрать ApiError из HTTP-ответа с ошибкой (тело уже прочитано, может быть не-JSON). */
export function errorFromResponse(status: number, body: unknown, retryAfterHeader?: string | null): ApiError {
  const obj = body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : undefined;
  const code = typeof obj?.code === 'string' ? obj.code : undefined;
  const kind = kindForStatus(status, code);
  const bodyRetry = typeof obj?.retryAfter === 'number' && obj.retryAfter >= 0 ? obj.retryAfter : undefined;
  const retryAfter = parseRetryAfter(retryAfterHeader) ?? bodyRetry;
  const fields = kind === 'validation' ? normalizeFields(obj?.fields) : undefined;
  const detail =
    status >= 400 && status < 500 && kind !== 'provider' && kind !== 'unauthorized' ? safeDetail(obj?.detail) : undefined;
  let userMessage = detail;
  if (kind === 'rate_limited' && retryAfter && detail && !/\d/.test(detail)) {
    userMessage = `${detail.replace(/\.$/, '')}. Повторите через ${formatSeconds(retryAfter)}.`;
  }
  return new ApiError({
    kind,
    status,
    code,
    fields,
    retryAfter,
    userMessage,
    debug: `HTTP ${status}${code ? ` ${code}` : ''}`,
  });
}

/** Привести любое исключение к ApiError (TypeError → network и т.д.). */
export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  const name = (e as { name?: string } | null)?.name;
  if (name === 'TimeoutError') return new ApiError({ kind: 'timeout', cause: e });
  if (name === 'AbortError') return new ApiError({ kind: 'aborted', cause: e });
  if (e instanceof TypeError) return new ApiError({ kind: 'network', cause: e, debug: 'network error' });
  return new ApiError({ kind: 'server', cause: e, debug: 'unexpected error' });
}

/** Текст ошибки для пользователя из чего угодно. */
export function userMessageOf(e: unknown): string {
  return toApiError(e).userMessage;
}
