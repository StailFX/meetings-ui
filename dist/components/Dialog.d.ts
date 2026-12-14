import { type ReactNode, type RefObject } from 'react';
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
/** Модальный диалог (APG Dialog Modal): focus trap, Esc, возврат фокуса, блокировка прокрутки. */
export declare function Dialog({ open, onClose, title, description, children, footer, initialFocusRef, closeOnBackdrop, role, width, closeLabel, }: DialogProps): import("react").ReactPortal | null;
export interface ConfirmDialogProps extends Pick<DialogProps, 'open' | 'title' | 'description' | 'onClose'> {
    confirmLabel: string;
    cancelLabel?: string;
    disabled?: boolean;
    onConfirm: () => void;
}
/** Опасное действие всегда требует явного выбора, начальный фокус — на отмене. */
export declare function ConfirmDialog({ confirmLabel, cancelLabel, onConfirm, disabled, ...props }: ConfirmDialogProps): import("@emotion/react/jsx-runtime").JSX.Element;
