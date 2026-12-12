import { type TextFieldProps } from './TextField';
export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'endAdornment'> {
    /** Подписи кнопки показа/скрытия пароля. */
    toggleLabels?: {
        show: string;
        hide: string;
    };
}
/** Поле пароля с кнопкой «Показать пароль» (aria-pressed). */
export declare const PasswordField: import("react").ForwardRefExoticComponent<PasswordFieldProps & import("react").RefAttributes<HTMLInputElement>>;
