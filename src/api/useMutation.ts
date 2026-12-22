import { useCallback, useEffect, useRef, useState } from 'react';
import { createRequestId } from '../runtime/brojsLoader';
import { ApiError, toApiError } from './errors';
import { stableKey } from './stableKey';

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
  return createRequestId();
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
  const generation = useRef(0);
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
    const gen = ++generation.current;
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
      if (gen !== generation.current) return undefined;
      pendingId.current = null;
      if (mounted.current) setState({ pending: false });
      optsRef.current.onSuccess?.(out, input);
      return out;
    } catch (e) {
      if (gen !== generation.current) return undefined;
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
      if (gen === generation.current) {
        lock.current = false;
        if (controller.current === c) controller.current = null;
      }
    }
  }, []);

  const reset = useCallback(() => {
    generation.current++;
    controller.current?.abort();
    controller.current = null;
    lock.current = false;
    pendingId.current = null;
    if (mounted.current) setState({ pending: false });
  }, []);

  return {
    run,
    pending: state.pending,
    error: state.error,
    fieldErrors: state.error?.kind === 'validation' ? state.error.fields : undefined,
    reset,
  };
}
