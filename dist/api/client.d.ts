import { ApiError } from './errors';
export interface ApiClientOptions {
    baseUrl: string;
    /** Таймауты чтения/записи, мс. По умолчанию 15000 / 30000. */
    timeoutMs?: {
        read: number;
        write: number;
    };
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
export declare function createApiClient(options: ApiClientOptions): ApiClient;
