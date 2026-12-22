import { useContext, useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { tokens as t } from '../../tokens';
import { IconButton } from '../Button';
import { CloseIcon } from '../../icons';
import { backdropCss, bodyCss, closeCss, footCss, headCss, panelCss } from './dialog.styles';
import { acquireScrollLock, DialogDepthContext, isTopmostDialog, popDialog, pushDialog, releaseScrollLock } from './dialogStack';
import { findInitialFocusTarget, trapDialogTabKey } from './focusTrap';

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
  /** Контейнер для портала; по умолчанию document.body. */
  portalContainer?: Element | null;
}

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
  portalContainer,
}: DialogProps) {
  const uid = useId();
  const depth = useContext(DialogDepthContext);
  const titleId = `${uid}-title`;
  const descId = description ? `${uid}-desc` : undefined;
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropDownRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    pushDialog(uid, depth);
    acquireScrollLock();

    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (isTopmostDialog(uid)) {
      findInitialFocusTarget(panel, initialFocusRef)?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (!isTopmostDialog(uid) || e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && panel) trapDialogTabKey(e, panel);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      backdropDownRef.current = false;
      popDialog(uid);
      releaseScrollLock();
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, uid, depth]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      css={backdropCss}
      style={depth > 0 ? { zIndex: t.z.dialog + depth } : undefined}
      onMouseDown={(e) => {
        backdropDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const startedOnBackdrop = backdropDownRef.current;
        backdropDownRef.current = false;
        if (closeOnBackdrop && startedOnBackdrop && e.target === e.currentTarget) {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <DialogDepthContext.Provider value={depth + 1}>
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
      </DialogDepthContext.Provider>
    </div>,
    portalContainer ?? document.body,
  );
}
