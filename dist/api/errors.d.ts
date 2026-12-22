import { type ApiErrorKind } from './errorMessages';
export { DEFAULT_ERROR_MESSAGES, PROVIDER_MESSAGES, defaultMessage, isRetryableKind, kindForStatus, } from './errorMessages';
export type { ApiErrorKind } from './errorMessages';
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
