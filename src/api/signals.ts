type AbortSignalStatics = typeof AbortSignal & {
  any?: (signals: AbortSignal[]) => AbortSignal;
  timeout?: (ms: number) => AbortSignal;
};

export interface ManagedSignal {
  signal: AbortSignal;
  cleanup: () => void;
}

export function makeDomError(message: string, name: string): Error {
  try {
    return new DOMException(message, name);
  } catch {
    const e = new Error(message);
    e.name = name;
    return e;
  }
}

export function timeoutSignal(ms: number): ManagedSignal {
  const S = AbortSignal as AbortSignalStatics;
  if (typeof S.timeout === 'function') {
    return { signal: S.timeout(ms), cleanup: () => undefined };
  }
  const c = new AbortController();
  const id = setTimeout(() => c.abort(makeDomError('The operation timed out.', 'TimeoutError')), ms);
  return {
    signal: c.signal,
    cleanup: () => clearTimeout(id),
  };
}

export function anySignal(signals: AbortSignal[]): ManagedSignal {
  const S = AbortSignal as AbortSignalStatics;
  if (typeof S.any === 'function') {
    return { signal: S.any(signals), cleanup: () => undefined };
  }
  const c = new AbortController();
  const listeners: Array<{ s: AbortSignal; fn: () => void }> = [];
  const cleanup = () => {
    for (const { s, fn } of listeners) s.removeEventListener('abort', fn);
    listeners.length = 0;
  };
  for (const s of signals) {
    if (s.aborted) {
      cleanup();
      c.abort(s.reason);
      return { signal: c.signal, cleanup };
    }
    const fn = () => {
      cleanup();
      c.abort(s.reason);
    };
    listeners.push({ s, fn });
    s.addEventListener('abort', fn, { once: true });
  }
  return { signal: c.signal, cleanup };
}
