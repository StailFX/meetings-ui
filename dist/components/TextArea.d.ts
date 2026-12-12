import { type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { type FieldBaseProps } from './FormField';
export interface TextAreaProps extends FieldBaseProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className' | 'required'> {
    /** Автоматически подстраивать высоту под текст. По умолчанию true. */
    autosize?: boolean;
    minRows?: number;
    maxRows?: number;
    onValueChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
}
export declare const TextArea: import("react").ForwardRefExoticComponent<TextAreaProps & import("react").RefAttributes<HTMLTextAreaElement>>;
