import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { InternalToastItem, ToastApi, ToastOptions } from './types';

export function useToastStore(limit: number) {
  const [items, setItems] = useState<InternalToastItem[]>([]);
  const counter = useRef(0);
  const versionCounter = useRef(0);
  const dismissers = useRef(new Map<string, () => void>());

  const dismiss = useCallback((id: string) => {
    dismissers.current.delete(id);
    setItems((list) => list.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (o: ToastOptions) => {
      const id = o.id ?? `toast-${++counter.current}`;
      const tone = o.tone ?? 'info';
      const item: InternalToastItem = {
        ...o,
        id,
        tone,
        duration: o.duration ?? (tone === 'error' ? 8000 : 5000),
        version: ++versionCounter.current,
      };
      setItems((list) => [...list.filter((x) => x.id !== id), item].slice(-limit));
      return id;
    },
    [limit],
  );

  useEffect(() => {
    const activeIds = new Set(items.map((x) => x.id));
    for (const id of dismissers.current.keys()) {
      if (!activeIds.has(id)) dismissers.current.delete(id);
    }
  }, [items]);

  useEffect(
    () => () => {
      dismissers.current.clear();
    },
    [],
  );

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: 'success' }),
      warning: (title, description) => show({ title, description, tone: 'warning' }),
      error: (title, description) => show({ title, description, tone: 'error' }),
      info: (title, description) => show({ title, description, tone: 'info' }),
    }),
    [show, dismiss],
  );

  const getDismiss = (id: string) => {
    let fn = dismissers.current.get(id);
    if (!fn) {
      fn = () => {
        dismissers.current.delete(id);
        dismiss(id);
      };
      dismissers.current.set(id, fn);
    }
    return fn;
  };

  return { items, api, getDismiss };
}
