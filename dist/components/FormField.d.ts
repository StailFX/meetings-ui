import { type ReactNode } from 'react';
export interface FieldControlProps {
    id: string;
    labelId: string;
    'aria-describedby'?: string;
    'aria-invalid'?: true;
    'aria-required'?: true;
}
export interface FormFieldProps {
    label?: ReactNode;
    hint?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    /** Скрыть подпись визуально (останется для скринридеров). */
    hideLabel?: boolean;
    /** id контрола; по умолчанию генерируется. */
    id?: string;
    className?: string;
    /** Render-prop: получает id/aria-атрибуты, которые надо повесить на контрол. */
    children: (field: FieldControlProps) => ReactNode;
}
/** Общие props полей, которые оборачиваются в FormField. */
export interface FieldBaseProps {
    label?: ReactNode;
    hint?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    hideLabel?: boolean;
    id?: string;
    className?: string;
}
/** Связывает label/hint/error с контролом через id, aria-describedby и aria-invalid. */
export declare function FormField({ label, hint, error, required, hideLabel, id, className, children }: FormFieldProps): import("@emotion/react/jsx-runtime").JSX.Element;
