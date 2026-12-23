import type { ApiError } from './apiError';

export type RequestStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface UseRequestOptions {
  /** false — не запрашивать (status: idle). */
  enabled?: boolean;
  /** Перечитать при фокусе окна / возврате на вкладку. */
  refetchOn?: Array<'focus' | 'visible'>;
  /** Подписка на внешние события (например, шина ремоутов); возвращает отписку. При смене ссылки функции переподписывается (передавайте стабильный useCallback). */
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
