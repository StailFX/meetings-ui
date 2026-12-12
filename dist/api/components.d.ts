import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { RequestStatus } from './hooks';
export interface ErrorBoundaryFallbackProps {
    error: Error;
    reset: () => void;
}
export interface ErrorBoundaryProps {
    children: ReactNode;
    /** Свой fallback: узел или функция ({ error, reset }). */
    fallback?: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
    /** Сообщить об ошибке (логирование без пользовательских данных). */
    onError?: (error: Error, info: ErrorInfo) => void;
    /** При изменении любого значения граница сбрасывается. */
    resetKeys?: readonly unknown[];
    /** Ссылка «На главную» в fallback по умолчанию; null — без неё. */
    homeHref?: string | null;
    title?: ReactNode;
    minHeight?: number | string;
}
interface BoundaryState {
    error: Error | null;
    key: number;
}
/** Граница ошибок рендера: «Раздел не отобразился» + «Повторить» (ремоунт) + «На главную». */
export declare class ErrorBoundary extends Component<ErrorBoundaryProps, BoundaryState> {
    state: BoundaryState;
    static getDerivedStateFromError(error: Error): Partial<BoundaryState>;
    componentDidCatch(error: Error, info: ErrorInfo): void;
    componentDidUpdate(prev: ErrorBoundaryProps): void;
    reset: () => void;
    render(): string | number | boolean | import("@emotion/react/jsx-runtime").JSX.Element | Iterable<ReactNode> | null | undefined;
}
export interface RequestStateProps {
    status: RequestStatus;
    error?: unknown;
    onRetry?: () => void;
    /** Что показать при загрузке; по умолчанию три строки Skeleton. */
    skeleton?: ReactNode;
    /** Резерв высоты блока во всех состояниях (без CLS). */
    minHeight?: number | string;
    /** Данные пустые — показать empty вместо children. */
    isEmpty?: boolean;
    empty?: ReactNode;
    /** Заголовок ошибки. */
    errorTitle?: ReactNode;
    children?: ReactNode | (() => ReactNode);
    className?: string;
}
/** Единый вид загрузки/ошибки/пустого состояния с зарезервированной высотой. */
export declare function RequestState({ status, error, onRetry, skeleton, minHeight, isEmpty, empty, errorTitle, children, className, }: RequestStateProps): import("@emotion/react/jsx-runtime").JSX.Element;
export interface InlineErrorProps {
    error?: unknown;
    onRetry?: () => void;
    retryLabel?: string;
    className?: string;
}
/** Компактная ошибка рядом с действием: только userMessage, aborted не показывается. */
export declare function InlineError({ error, onRetry, retryLabel, className }: InlineErrorProps): import("@emotion/react/jsx-runtime").JSX.Element | null;
/** Текст ошибки поля из ApiError (422 fields) или словаря fields. */
export declare function getFieldError(source: unknown, name: string): string | undefined;
export interface FieldErrorProps {
    name: string;
    /** ApiError или словарь fields. */
    error?: unknown;
    id?: string;
    className?: string;
}
/** Ошибка конкретного поля из 422-ответа. Для полей кита проще передать getFieldError() в prop error. */
export declare function FieldError({ name, error, id, className }: FieldErrorProps): import("@emotion/react/jsx-runtime").JSX.Element | null;
export {};
