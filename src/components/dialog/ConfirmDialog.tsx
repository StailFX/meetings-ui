import { Button } from '../Button';
import { Dialog, type DialogProps } from './Dialog';

export interface ConfirmDialogProps
  extends Pick<DialogProps, 'open' | 'title' | 'description' | 'onClose' | 'portalContainer'> {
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
