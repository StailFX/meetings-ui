import { css, keyframes } from '@emotion/react';
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { tokens as t, motion } from '../tokens';
import { CloseIcon } from '../icons';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Кнопки внизу. */
  footer?: ReactNode;
  /** Элемент, который получит фокус при открытии; по умолчанию первый фокусируемый. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Закрывать по клику на подложку. По умолчанию true. */
  closeOnBackdrop?: boolean;
  /** alertdialog для подтверждений опасных действий. */
  role?: 'dialog' | 'alertdialog';
  width?: number | string;
  closeLabel?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

const fade = keyframes`from { opacity: 0; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px) scale(0.98); }`;

const backdropCss = css`
  position: fixed;
  inset: 0;
  z-index: ${t.z.dialog};
  display: grid;
  place-items: center;
  padding: 16px;
  background: ${t.color.overlay};
  animation: ${fade} ${motion.base} ${motion.easing};
`;
const panelCss = css`
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-height: calc(100vh - 32px);
  overflow: hidden;
  border-radius: ${t.radius.xl};
  background: ${t.color.surface};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  color: ${t.color.ink};
  animation: ${rise} ${motion.slow} ${motion.easing};
  &:focus {
    outline: none;
  }
`;
const headCss = css`
  padding: 20px 56px 0 22px;
  h2 {
    margin: 0;
    color: ${t.color.heading};
    font-size: ${t.font.size.lg};
    font-weight: ${t.font.weight.semibold};
    letter-spacing: -0.02em;
  }
  p {
    margin: 6px 0 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.md};
  }
`;
const bodyCss = css`
  padding: 16px 22px;
  overflow-y: auto;
`;
const footCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 22px 18px;
  border-top: 1px solid ${t.color.line};
`;
const closeCss = css`
  position: absolute;
  top: 14px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.sm};
  background: transparent;
  color: ${t.color.muted};
  cursor: pointer;
  &:hover {
    background: ${t.color.pineSoft};
    color: ${t.color.pine};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 1px;
  }
`;

/** Модальный диалог (APG Dialog Modal): focus trap, Esc, возврат фокуса, блокировка прокрутки. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  initialFocusRef,
  closeOnBackdrop = true,
  role = 'dialog',
  width = 520,
  closeLabel = 'Закрыть',
}: DialogProps) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = description ? `${uid}-desc` : undefined;
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const target =
      initialFocusRef?.current ??
      panel?.querySelector<HTMLElement>('[data-autofocus]') ??
      panel?.querySelector<HTMLElement>('[data-dialog-body]')?.querySelector<HTMLElement>(FOCUSABLE) ??
      panel?.querySelector<HTMLElement>(FOCUSABLE) ??
      panel;
    target?.focus();

    const { body } = document;
    const prevOverflow = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!nodes.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPadding;
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      css={backdropCss}
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        css={panelCss}
        style={{ maxWidth: width }}
      >
        <div css={headCss}>
          <h2 id={titleId}>{title}</h2>
          {description && <p id={descId}>{description}</p>}
        </div>
        <button type="button" css={closeCss} aria-label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </button>
        {children != null && (
          <div css={bodyCss} data-dialog-body="">
            {children}
          </div>
        )}
        {footer && <div css={footCss}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
