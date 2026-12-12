export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation'
  | 'rate_limited'
  | 'provider'
  | 'server'
  | 'bad_response';

/** Тексты по умолчанию: всегда по-русски, без URL, HTTP-кодов и стектрейсов. */
export const DEFAULT_ERROR_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Нет связи с сервером. Проверьте подключение и повторите.',
  timeout: 'Сервер не ответил вовремя. Повторите попытку.',
  aborted: 'Запрос отменён.',
  unauthorized: 'Сеанс завершён. Войдите снова.',
  forbidden: 'Недостаточно прав для этого действия.',
  not_found: 'Не найдено. Возможно, запись удалили.',
  conflict: 'Данные изменились в другой вкладке. Загрузили актуальную версию.',
  validation: 'Проверьте выделенные поля.',
  rate_limited: 'Слишком много запросов. Повторите позже.',
  provider: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
  server: 'Сервис временно недоступен. Повторите позже.',
  bad_response: 'Сервис временно недоступен. Повторите позже.',
};

/** Тексты для кодов провайдера (ProviderError на сервере). */
export const PROVIDER_MESSAGES: Record<string, string> = {
  provider_timeout: 'GigaChat не ответил вовремя — попробуйте ещё раз или выберите ручной разбор.',
  provider_quota: 'Лимит GigaChat исчерпан. Повторите позже или выберите ручной разбор.',
  provider_auth: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
  provider_bad_output: 'Модель вернула некорректный результат — повторите или разберите вручную.',
  provider_unavailable: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
};

export interface ApiErrorInit {
  kind: ApiErrorKind;
  status?: number;
  code?: string;
  fields?: Record<string, string>;
  retryAfter?: number;
  retryable?: boolean;
  userMessage?: string;
  /** Техническое описание для логов (не показывать пользователю). */
  debug?: string;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** 0 для network/timeout/aborted. */
  readonly status: number;
  readonly code?: string;
  readonly fields?: Record<string, string>;
  /** Секунды до повтора (Retry-After / retryAfter). */
  readonly retryAfter?: number;
  readonly retryable: boolean;
  /** Всегда русский текст, безопасный для показа. */
  readonly userMessage: string;

  constructor(init: ApiErrorInit) {
    const userMessage = init.userMessage ?? defaultMessage(init.kind, init.code, init.retryAfter);
    super(init.debug ?? userMessage);
    this.name = 'ApiError';
    this.kind = init.kind;
    this.status = init.status ?? 0;
    this.code = init.code;
    this.fields = init.fields;
    this.retryAfter = init.retryAfter;
    this.retryable = init.retryable ?? isRetryableKind(init.kind, init.status ?? 0, init.code);
    this.userMessage = userMessage;
    if (init.cause !== undefined) (this as { cause?: unknown }).cause = init.cause;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

export function defaultMessage(kind: ApiErrorKind, code?: string, retryAfter?: number): string {
  if (code && PROVIDER_MESSAGES[code]) {
    if (code === 'provider_quota' && retryAfter) {
      return `Лимит GigaChat исчерпан. Повторите через ${formatSeconds(retryAfter)} или выберите ручной разбор.`;
    }
    return PROVIDER_MESSAGES[code];
  }
  if (kind === 'rate_limited' && retryAfter) {
    return `Слишком много запросов. Повторите через ${formatSeconds(retryAfter)}.`;
  }
  return DEFAULT_ERROR_MESSAGES[kind];
}

function formatSeconds(s: number): string {
  if (s < 60) return `${Math.ceil(s)} с`;
  return `${Math.ceil(s / 60)} мин`;
}

export function isRetryableKind(kind: ApiErrorKind, status: number, code?: string): boolean {
  if (kind === 'network' || kind === 'timeout' || kind === 'provider' || kind === 'rate_limited') return true;
  if (code?.startsWith('provider_')) return true;
  return status === 425 || status === 429 || status === 502 || status === 503 || status === 504;
}

export function kindForStatus(status: number, code?: string): ApiErrorKind {
  if (code?.startsWith('provider_')) return 'provider';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404 || status === 410) return 'not_found';
  if (status === 409) return 'conflict';
  if (status === 400 || status === 422) return 'validation';
  if (status === 425 || status === 429) return 'rate_limited';
  return 'server';
}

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
  const detail = status >= 400 && status < 500 && kind !== 'provider' && kind !== 'unauthorized' ? safeDetail(obj?.detail) : undefined;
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
