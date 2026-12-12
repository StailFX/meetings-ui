import { type ReactNode } from 'react';
export interface EmptyStateProps {
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    /** Кнопка или ссылка действия. */
    action?: ReactNode;
    /** Мин. высота блока, чтобы не прыгала вёрстка. */
    minHeight?: number | string;
    className?: string;
}
export declare function EmptyState({ title, description, icon, action, minHeight, className }: EmptyStateProps): import("@emotion/react/jsx-runtime").JSX.Element;
export interface ErrorStateProps {
    title?: ReactNode;
    description?: ReactNode;
    /** Обработчик кнопки «Повторить»; без него кнопки нет. */
    onRetry?: () => void;
    retryLabel?: string;
    /** Показывать загрузку на кнопке во время повторной попытки. */
    retrying?: boolean;
    /** Технические детали (код ошибки, requestId). */
    details?: ReactNode;
    /** Дополнительное действие рядом с «Повторить» (например, «На главную»). */
    secondaryAction?: ReactNode;
    minHeight?: number | string;
    className?: string;
}
export declare function ErrorState({ title, description, onRetry, retryLabel, retrying, details, secondaryAction, minHeight, className, }: ErrorStateProps): import("@emotion/react/jsx-runtime").JSX.Element;
