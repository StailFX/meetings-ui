import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import type { ButtonSize, ButtonVariant } from './buttonVariants.styles';

export type { ButtonSize, ButtonVariant } from './buttonVariants.styles';

export interface ButtonCommonProps {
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

export type ButtonAsButtonProps = ButtonCommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { as?: 'button' };
export type ButtonAsLinkProps = ButtonCommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { as: 'a'; disabled?: boolean };
export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;
