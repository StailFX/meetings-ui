import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, toApiError } from './errors';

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
export function stableKey(value: unknown): string {
  const seen = new WeakSet<object>();
  return JSON.stringify(value, (_k, v) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (seen.has(v)) return '[circular]';
      seen.add(v);
      return Object.keys(v)
        .sort()
        .reduce<Record<string, unknown>>((acc, k) => {
          acc[k] = (v as Record<string, unknown>)[k];
          return acc;
        }, {});
    }
    return v;
  });
}

/**
 * Чтение данных: отменяет прошлый запрос при смене key и размонтировании,
 * отбрасывает устаревшие ответы по счётчику поколений, умеет retry/reload.
 */
export function useRequest<T>(
  key: readonly unknown[],
  fn: (signal: AbortSignal) => Promise<T>,
  options: UseRequestOptions = {},
): UseRequestResult<T> {
  const { enabled = true, refetchOn, subscribe } = options;
  const [state, setState] = useState<{ data?: T; error?: ApiError; status: RequestStatus; refreshing: boolean }>({
    status: enabled ? 'loading' : 'idle',
    refreshing: false,
  });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const k = stableKey(key);

  const run = useCallback(
    (mode: 'load' | 'background') => {
      controller.current?.abort();
      const c = new AbortController();
      controller.current = c;
      const gen = ++generation.current;
      setState((s) =>
        mode === 'background' && s.status === 'ready'
          ? { ...s, refreshing: true }
          : { data: mode === 'background' ? s.data : undefined, status: 'loading', refreshing: false },
      );
      fnRef.current(c.signal).then(
        (data) => {
          if (!mounted.current || gen !== generation.current) return;
          setState({ data, status: 'ready', refreshing: false });
        },
        (e: unknown) => {
          if (!mounted.current || gen !== generation.current) return;
          const err = toApiError(e);
          if (err.kind === 'aborted' && c.signal.aborted) return;
          setState((s) =>
            s.status === 'ready' && mode === 'background'
              ? { ...s, refreshing: false, error: err }
              : { data: undefined, error: err, status: 'error', refreshing: false },
          );
        },
      );
    },
    [],
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      controller.current?.abort();
      generation.current++;
      setState({ status: 'idle', refreshing: false });
      return;
    }
    run('load');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, enabled]);

  const reload = useCallback(() => {
    if (enabled) run('background');
  }, [enabled, run]);
  const retry = useCallback(() => {
    if (enabled) run('load');
  }, [enabled, run]);

  const focus = refetchOn?.includes('focus');
  const visible = refetchOn?.includes('visible');
  useEffect(() => {
    if (!enabled || (!focus && !visible)) return;
    const onFocus = () => reload();
    const onVisible = () => {
      if (document.visibilityState === 'visible') reload();
    };
    if (focus) window.addEventListener('focus', onFocus);
    if (visible) document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, focus, visible, reload]);

  useEffect(() => {
    if (!enabled || !subscribe) return;
    return subscribe(reload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, subscribe ? 1 : 0, reload]);

  return { ...state, retry, reload };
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

export function newRequestId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Запись: ref-lock от двойного сабмита, стабильный requestId на время одной правки,
 * optimistic + rollback, 409 → onConflict, 422 → fieldErrors. Ошибки не бросает: run вернёт undefined.
 */
export function useMutation<I, O>(
  fn: (input: I, ctx: MutationContext) => Promise<O>,
  options: UseMutationOptions<I, O> = {},
): UseMutationResult<I, O> {
  const [state, setState] = useState<{ pending: boolean; error?: ApiError }>({ pending: false });
  const lock = useRef(false);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const optsRef = useRef(options);
  optsRef.current = options;
  const pendingId = useRef<{ id: string; key: string } | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);

  const run = useCallback(async (input: I): Promise<O | undefined> => {
    if (lock.current) return undefined;
    lock.current = true;
    const key = stableKey(input);
    if (!pendingId.current || pendingId.current.key !== key) pendingId.current = { id: newRequestId(), key };
    const requestId = pendingId.current.id;
    const c = new AbortController();
    controller.current = c;
    if (mounted.current) setState({ pending: true });
    let rollback: (() => void) | void = undefined;
    try {
      rollback = optsRef.current.optimistic?.(input);
      const out = await fnRef.current(input, { requestId, signal: c.signal });
      pendingId.current = null;
      if (mounted.current) setState({ pending: false });
      optsRef.current.onSuccess?.(out, input);
      return out;
    } catch (e) {
      const err = toApiError(e);
      if (typeof rollback === 'function') rollback();
      // requestId сохраняем только для повторяемых сбоев (ответ мог потеряться).
      if (!err.retryable) pendingId.current = null;
      if (err.kind === 'aborted') {
        if (mounted.current) setState({ pending: false });
        return undefined;
      }
      if (err.kind === 'conflict') optsRef.current.onConflict?.(err);
      optsRef.current.onError?.(err, input);
      if (mounted.current) setState({ pending: false, error: err });
      return undefined;
    } finally {
      lock.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    pendingId.current = null;
    setState({ pending: false });
  }, []);

  return {
    run,
    pending: state.pending,
    error: state.error,
    fieldErrors: state.error?.kind === 'validation' ? state.error.fields : undefined,
    reset,
  };
}
