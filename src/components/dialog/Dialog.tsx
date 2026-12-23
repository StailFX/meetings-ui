import { useId, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { tokens as t } from '../../tokens';
import { IconButton } from '../Button';
import { CloseIcon } from '../../icons';
import { backdropCss, bodyCss, closeCss, footCss, headCss, panelCss } from './dialog.styles';
import { DialogDepthContext } from './dialogStack';
import { useDialogLifecycle } from './useDialogLifecycle';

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
  open, onClose, title, description, children, footer, initialFocusRef,
  closeOnBackdrop = true, role = 'dialog', width = 520, closeLabel = 'Закрыть', portalContainer,
}: DialogProps) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = description ? `${uid}-desc` : undefined;
  const { depth, panelRef, onBackdropMouseDown, onBackdropClick } = useDialogLifecycle({
    open, uid, onClose, closeOnBackdrop, initialFocusRef,
  });

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      css={backdropCss}
      style={depth > 0 ? { zIndex: t.z.dialog + depth } : undefined}
      onMouseDown={onBackdropMouseDown}
      onClick={onBackdropClick}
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
