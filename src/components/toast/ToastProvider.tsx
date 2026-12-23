import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { listCss, regionCss } from './toast.styles';
import { ToastView } from './ToastItem';
import type { ToastApi, ToastProviderProps } from './types';
import { useToastStore } from './useToastStore';

const ToastContext = createContext<ToastApi | null>(null);

/** Провайдер уведомлений; `useToast()` даёт show/success/warning/error/info/dismiss. */
export function ToastProvider({ children, limit = 4, portalContainer }: ToastProviderProps) {
  const { items, api, getDismiss } = useToastStore(limit);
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
