import { css, keyframes } from '@emotion/react';
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { tokens as t, motion } from '../tokens';
import { Button, IconButton } from './Button';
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
  min-width: 0;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 32px);
  overflow-wrap: anywhere;
  @media (max-height: 480px) { && { overflow-y: auto; display: block; } }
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
  @media (max-width: 480px) {
    > button { flex: 1 1 100%; min-width: 0; white-space: normal; }
  }
`;
const closeCss = css`
  position: absolute;
  top: 8px;
  right: 8px;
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
    const widthBeforeLock = document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    const delta = document.documentElement.clientWidth - widthBeforeLock;
    if (delta > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight || '0') + delta}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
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
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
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
        <IconButton css={closeCss} aria-label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </IconButton>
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

export interface ConfirmDialogProps extends Pick<DialogProps, 'open' | 'title' | 'description' | 'onClose'> {
  confirmLabel: string;
  cancelLabel?: string;
  disabled?: boolean;
  onConfirm: () => void;
}

/** Опасное действие всегда требует явного выбора, начальный фокус — на отмене. */
export function ConfirmDialog({ confirmLabel, cancelLabel = 'Отмена', onConfirm, disabled, ...props }: ConfirmDialogProps) {
  return (
    <Dialog
      {...props}
      role="alertdialog"
      footer={
        <>
          <Button data-autofocus variant="secondary" onClick={props.onClose}>{cancelLabel}</Button>
          <Button variant="danger" disabled={disabled} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    />
  );
}
