import { type ReactNode } from 'react';
import { type FieldBaseProps } from './FormField';
export interface ComboboxOption<V extends string = string> {
    value: V;
    label: string;
    description?: ReactNode;
    /** Дополнительные слова для поиска. */
    keywords?: string[];
    disabled?: boolean;
}
export interface ComboboxProps<V extends string = string> extends FieldBaseProps {
    options: ReadonlyArray<ComboboxOption<V>>;
    value?: V | null;
    defaultValue?: V | null;
    onChange?: (value: V) => void;
    placeholder?: string;
    disabled?: boolean;
    name?: string;
    /** Текст, когда фильтр ничего не нашёл. */
    emptyText?: string;
    /** Своя функция фильтрации. */
    filter?: (option: ComboboxOption<V>, query: string) => boolean;
    /** Сколько вариантов показывать максимум. По умолчанию 100. */
    maxResults?: number;
    'aria-label'?: string;
}
export declare function defaultComboboxFilter<V extends string>(o: ComboboxOption<V>, q: string): boolean;
/** Редактируемый combobox со списком (APG «list autocomplete»): поиск по вводу, выбор только из списка. */
export declare function Combobox<V extends string = string>({ options, value, defaultValue, onChange, placeholder, disabled: disabledProp, name, emptyText, filter, maxResults, label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel, }: ComboboxProps<V>): import("@emotion/react/jsx-runtime").JSX.Element;
