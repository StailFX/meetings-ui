import { type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { type FieldBaseProps } from './FormField';
/** Разрешены только текстовые типы: date/checkbox/radio кит запрещает. */
export type TextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
export interface TextFieldProps extends FieldBaseProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'id' | 'className' | 'required'> {
    type?: TextFieldType;
    /** Удобный колбэк со строкой; onChange тоже вызывается. */
    onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
    /** Элемент внутри поля справа (кнопка, иконка). */
    endAdornment?: ReactNode;
    startAdornment?: ReactNode;
}
export declare const TextField: import("react").ForwardRefExoticComponent<TextFieldProps & import("react").RefAttributes<HTMLInputElement>>;
export interface SearchFieldProps extends Omit<TextFieldProps, 'type' | 'defaultValue' | 'value' | 'onValueChange' | 'onChange' | 'endAdornment'> {
    value: string;
    onValueChange: (value: string) => void;
    clearLabel?: string;
}
/** Поиск с единым действием очистки и возвратом фокуса к строке. */
export declare function SearchField({ value, onValueChange, clearLabel, ...props }: SearchFieldProps): import("@emotion/react/jsx-runtime").JSX.Element;
