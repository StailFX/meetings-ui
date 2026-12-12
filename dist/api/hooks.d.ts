import { ApiError } from './errors';
export type RequestStatus = 'idle' | 'loading' | 'ready' | 'error';
export interface UseRequestOptions {
    /** false — не запрашивать (status: idle). */
    enabled?: boolean;
    /** Перечитать при фокусе окна / возврате на вкладку. */
    refetchOn?: Array<'focus' | 'visible'>;
    /** Подписка на внешние события (например, шина ремоутов); возвращает отписку. */
    subscribe?: (reload: () => void) => () => void;
}
export interface UseRequestResult<T> {
    data?: T;
    error?: ApiError;
    status: RequestStatus;
    /** Идёт фоновое обновление при уже показанных данных. */
    refreshing: boolean;
    /** Повторить после ошибки (показывает загрузку). */
    retry: () => void;
    /** Перечитать в фоне, сохранив текущие данные. */
    reload: () => void;
}
/** Версия JSON.stringify, устойчивая к порядку ключей, для сравнения key/input. */
export declare function stableKey(value: unknown): string;
/**
 * Чтение данных: отменяет прошлый запрос при смене key и размонтировании,
 * отбрасывает устаревшие ответы по счётчику поколений, умеет retry/reload.
 */
export declare function useRequest<T>(key: readonly unknown[], fn: (signal: AbortSignal) => Promise<T>, options?: UseRequestOptions): UseRequestResult<T>;
export interface MutationContext {
    /** Стабилен для одной правки: тот же input после сбоя → тот же requestId. */
    requestId: string;
    signal: AbortSignal;
}
export interface UseMutationOptions<I, O> {
    /** Применить оптимистичное изменение; вернуть функцию отката. */
    optimistic?: (input: I) => (() => void) | void;
    /** 409: перечитать данные. */
    onConflict?: (error: ApiError) => void;
    onSuccess?: (output: O, input: I) => void;
    onError?: (error: ApiError, input: I) => void;
}
export interface UseMutationResult<I, O> {
    run: (input: I) => Promise<O | undefined>;
    pending: boolean;
    error?: ApiError;
    /** 422 → тексты по полям. */
    fieldErrors?: Record<string, string>;
    reset: () => void;
}
export declare function newRequestId(): string;
/**
 * Запись: ref-lock от двойного сабмита, стабильный requestId на время одной правки,
 * optimistic + rollback, 409 → onConflict, 422 → fieldErrors. Ошибки не бросает: run вернёт undefined.
 */
export declare function useMutation<I, O>(fn: (input: I, ctx: MutationContext) => Promise<O>, options?: UseMutationOptions<I, O>): UseMutationResult<I, O>;
