import { css, keyframes } from '@emotion/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { tokens as t, motion } from '../tokens';
import { CloseIcon } from '../icons';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** мс до автоскрытия; 0 — не скрывать. По умолчанию 5000, для error — 8000. */
  duration?: number;
  action?: { label: string; onClick: () => void };
  id?: string;
}

export interface ToastItem extends Omit<ToastOptions, 'tone' | 'duration'> {
  tone: ToastTone;
  duration: number;
  id: string;
}

export interface ToastApi {
  show: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  success: (title: ReactNode, description?: ReactNode) => string;
  error: (title: ReactNode, description?: ReactNode) => string;
  info: (title: ReactNode, description?: ReactNode) => string;
}

const ToastContext = createContext<ToastApi | null>(null);

const slide = keyframes`from { opacity: 0; transform: translateY(8px); }`;

const regionCss = css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: ${t.z.toast};
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(380px, calc(100vw - 32px));
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
`;
const toastCss = css`
  position: relative;
  display: grid;
  grid-template-columns: 4px 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 12px 12px 12px 0;
  overflow: hidden;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius.md};
  background: ${t.color.surface};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  color: ${t.color.ink};
  pointer-events: auto;
  animation: ${slide} ${motion.base} ${motion.easing};
  strong {
    display: block;
    font-size: ${t.font.size.md};
    font-weight: ${t.font.weight.semibold};
  }
  p {
    margin: 2px 0 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.sm};
  }
`;
const stripe: Record<ToastTone, string> = {
  info: t.color.pine,
  success: t.color.success,
  warning: t.color.amber,
  error: t.color.coral,
};
const iconBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.muted};
  cursor: pointer;
  &:hover {
    background: ${t.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
  }
`;
const actionCss = css`
  margin-top: 8px;
  padding: 4px 10px;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius.pill};
  background: transparent;
  color: ${t.color.pine};
  font: inherit;
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
`;

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(item.duration);
  const startedAt = useRef(Date.now());
  useEffect(() => {
    if (!item.duration || paused) return;
    startedAt.current = Date.now();
    const timer = setTimeout(onDismiss, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, item.duration, onDismiss]);
  return (
    <li
      css={toastCss}
      role={item.tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      data-tone={item.tone}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span aria-hidden="true" css={{ alignSelf: 'stretch', background: stripe[item.tone], margin: '-12px 0' }} />
      <div>
        <strong>{item.title}</strong>
        {item.description && <p>{item.description}</p>}
        {item.action && (
          <button
            type="button"
            css={actionCss}
            onClick={() => {
              item.action?.onClick();
              onDismiss();
            }}
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button type="button" css={iconBtnCss} aria-label="Закрыть уведомление" onClick={onDismiss}>
        <CloseIcon />
      </button>
    </li>
  );
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Максимум одновременно видимых уведомлений. */
  limit?: number;
}

/** Провайдер уведомлений; `useToast()` даёт show/success/error/info/dismiss. */
export function ToastProvider({ children, limit = 4 }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const dismiss = useCallback((id: string) => setItems((list) => list.filter((x) => x.id !== id)), []);
  const show = useCallback(
    (o: ToastOptions) => {
      const id = o.id ?? `toast-${++counter.current}`;
      const tone = o.tone ?? 'info';
      const item: ToastItem = { ...o, id, tone, duration: o.duration ?? (tone === 'error' ? 8000 : 5000) };
      setItems((list) => [...list.filter((x) => x.id !== id), item].slice(-limit));
      return id;
    },
    [limit],
  );
  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: 'success' }),
      error: (title, description) => show({ title, description, tone: 'error' }),
      info: (title, description) => show({ title, description, tone: 'info' }),
    }),
    [show, dismiss],
  );
  const dismissers = useRef(new Map<string, () => void>());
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
  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <ol css={regionCss} aria-label="Уведомления">
            {items.map((item) => (
              <ToastView key={item.id} item={item} onDismiss={getDismiss(item.id)} />
            ))}
          </ol>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast() требует <ToastProvider> выше по дереву');
  return ctx;
}
