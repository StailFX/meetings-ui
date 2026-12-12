export type ApiErrorKind = 'network' | 'timeout' | 'aborted' | 'unauthorized' | 'forbidden' | 'not_found' | 'conflict' | 'validation' | 'rate_limited' | 'provider' | 'server' | 'bad_response';
/** Тексты по умолчанию: всегда по-русски, без URL, HTTP-кодов и стектрейсов. */
export declare const DEFAULT_ERROR_MESSAGES: Record<ApiErrorKind, string>;
/** Тексты для кодов провайдера (ProviderError на сервере). */
export declare const PROVIDER_MESSAGES: Record<string, string>;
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
export declare class ApiError extends Error {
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
    constructor(init: ApiErrorInit);
}
export declare function isApiError(e: unknown): e is ApiError;
export declare function defaultMessage(kind: ApiErrorKind, code?: string, retryAfter?: number): string;
export declare function isRetryableKind(kind: ApiErrorKind, status: number, code?: string): boolean;
export declare function kindForStatus(status: number, code?: string): ApiErrorKind;
/** detail сервера берётся только если это короткая строка без URL/трейсбэка/HTML. */
export declare function safeDetail(detail: unknown): string | undefined;
/** Retry-After: секунды или HTTP-дата. */
export declare function parseRetryAfter(header: string | null | undefined, now?: number): number | undefined;
/** Собрать ApiError из HTTP-ответа с ошибкой (тело уже прочитано, может быть не-JSON). */
export declare function errorFromResponse(status: number, body: unknown, retryAfterHeader?: string | null): ApiError;
/** Привести любое исключение к ApiError (TypeError → network и т.д.). */
export declare function toApiError(e: unknown): ApiError;
/** Текст ошибки для пользователя из чего угодно. */
export declare function userMessageOf(e: unknown): string;
