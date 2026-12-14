import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';
/** Для составных контролов с собственной раскладкой содержимого, например дней календаря. */
export declare const ButtonBase: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & import("react").RefAttributes<HTMLButtonElement>>;
export declare const IconButton: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & {
    'aria-label': string;
} & import("react").RefAttributes<HTMLButtonElement>>;
interface CommonProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Показывает спиннер, ставит aria-busy и блокирует нажатия. */
    loading?: boolean;
    /** Текст для скринридера во время loading. */
    loadingLabel?: string;
    fullWidth?: boolean;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
    children?: ReactNode;
}
export type ButtonAsButtonProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    as?: 'button';
};
export type ButtonAsLinkProps = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    as: 'a';
    disabled?: boolean;
};
export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;
/**
 * Кнопка. Disabled реализован через aria-disabled, чтобы кнопка оставалась
 * в фокусе и подсказка о причине читалась скринридером.
 */
export declare const Button: import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLButtonElement | HTMLAnchorElement>>;
export {};
