import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, toApiError } from './errors';
import { stableKey } from './stableKey';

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

  const run = useCallback((mode: 'load' | 'background') => {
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
  }, []);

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
  }, [enabled, subscribe, reload]);

  return { ...state, retry, reload };
}
