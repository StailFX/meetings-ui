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
