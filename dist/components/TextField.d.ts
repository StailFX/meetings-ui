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
