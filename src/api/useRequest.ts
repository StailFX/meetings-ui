import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiError } from './apiError';
import { toApiError } from './errorParsing';
import type { RequestStatus, UseRequestOptions, UseRequestResult } from './hookTypes';
import { stableKey } from './stableKey';
import { useRefetchTriggers } from './useRefetchTriggers';

export type { RequestStatus, UseRequestOptions, UseRequestResult } from './hookTypes';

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

  useRefetchTriggers(enabled, refetchOn, subscribe, reload);

  return { ...state, retry, reload };
}
