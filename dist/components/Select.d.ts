import { type ReactNode } from 'react';
import { type FieldBaseProps } from './FormField';
export interface SelectOption<V extends string = string> {
    value: V;
    label: string;
    /** Вторая строка в списке. */
    description?: ReactNode;
    disabled?: boolean;
}
export interface SelectProps<V extends string = string> extends FieldBaseProps {
    options: ReadonlyArray<SelectOption<V>>;
    /** Controlled-значение; null — ничего не выбрано. */
    value?: V | null;
    defaultValue?: V | null;
    onChange?: (value: V) => void;
    placeholder?: string;
    disabled?: boolean;
    /** Имя для отправки формы (скрытое поле). */
    name?: string;
    size?: 'sm' | 'md';
    'aria-label'?: string;
}
/** Select-only combobox по ARIA APG: стрелки, Home/End, PageUp/PageDown, Enter/Space, Esc, Tab, type-ahead. */
export declare function Select<V extends string = string>({ options, value, defaultValue, onChange, placeholder, disabled, name, size, label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel, }: SelectProps<V>): import("@emotion/react/jsx-runtime").JSX.Element;
