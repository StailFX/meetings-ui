import { defaultMessage, isRetryableKind, type ApiErrorKind } from './errorMessages';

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
