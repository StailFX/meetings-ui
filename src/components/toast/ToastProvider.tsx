import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { listCss, regionCss } from './toast.styles';
import { ToastView } from './ToastItem';
import type { InternalToastItem, ToastApi, ToastOptions, ToastProviderProps } from './types';

const ToastContext = createContext<ToastApi | null>(null);

/** Провайдер уведомлений; `useToast()` даёт show/success/warning/error/info/dismiss. */
export function ToastProvider({ children, limit = 4, portalContainer }: ToastProviderProps) {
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

  const politeItems = items.filter((item) => item.tone !== 'error');
  const assertiveItems = items.filter((item) => item.tone === 'error');

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div css={regionCss} role="region" aria-label="Уведомления">
            <ol css={listCss} aria-live="polite" aria-relevant="additions text">
              {politeItems.map((item) => (
                <ToastView key={item.id} item={item} onDismiss={getDismiss(item.id)} />
              ))}
            </ol>
            <ol css={listCss} aria-live="assertive" aria-relevant="additions text">
              {assertiveItems.map((item) => (
                <ToastView key={item.id} item={item} onDismiss={getDismiss(item.id)} />
              ))}
            </ol>
          </div>,
          portalContainer ?? document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast() требует <ToastProvider> выше по дереву');
  return ctx;
}
