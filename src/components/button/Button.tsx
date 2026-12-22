import { css } from '@emotion/react';
import {
  forwardRef,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { visuallyHidden } from '../../styles';
import { useFieldsetDisabled, useMergedRefs } from '../../utils';
import { Spinner } from '../Spinner';
import { baseCss, iconSlotCss, sizes, variants, type ButtonSize, type ButtonVariant } from './button.styles';
import { ButtonBase } from './IconButton';

export type { ButtonSize, ButtonVariant } from './button.styles';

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

export type ButtonAsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { as?: 'button' };
export type ButtonAsLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { as: 'a'; disabled?: boolean };
export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

function hasNode(node: ReactNode): boolean {
  return node != null && node !== false && node !== true && node !== '';
}

/**
 * Кнопка. Disabled реализован через aria-disabled, чтобы кнопка оставалась
 * в фокусе и подсказка о причине читалась скринридером.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingLabel = 'Загрузка',
    fullWidth,
    iconLeft,
    iconRight,
    children,
    disabled,
    onClick,
    ...rest
  } = props as CommonProps & {
    disabled?: boolean;
    onClick?: (e: MouseEvent<HTMLElement>) => void;
    as?: 'a' | 'button';
    [key: string]: unknown;
  };
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mergedButtonRef = useMergedRefs(ref as Ref<HTMLButtonElement>, buttonRef);
  const fieldsetDisabled = useFieldsetDisabled(buttonRef, rest.as === 'a' ? false : disabled);
  const inactive = Boolean(disabled || loading || (rest.as !== 'a' && fieldsetDisabled));
  const styles = [baseCss, sizes[size], variants[variant], fullWidth && css({ width: '100%' })];
  const content = (
    <>
      {hasNode(iconLeft) && <span css={iconSlotCss}>{iconLeft}</span>}
      {hasNode(children) && <span>{children}</span>}
      {hasNode(iconRight) && <span css={iconSlotCss}>{iconRight}</span>}
      {loading && <span data-progress=""><Spinner size={size === 'sm' ? 14 : 16} /></span>}
      {loading && <span css={visuallyHidden}>{loadingLabel}</span>}
    </>
  );
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (inactive) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  if (rest.as === 'a') {
    const { as: _as, href, ...anchorRest } = rest as { as: 'a'; href?: string } & Record<string, unknown>;
    return (
      <a
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        ref={ref as Ref<HTMLAnchorElement>}
        href={inactive ? undefined : href}
        role={inactive ? 'link' : undefined}
        tabIndex={inactive ? 0 : (anchorRest.tabIndex as number | undefined)}
        aria-disabled={inactive || undefined}
        aria-busy={loading || undefined}
        css={styles}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  }
  const { as: _as, type = 'button', ...buttonRest } = rest as { as?: 'button'; type?: 'button' | 'submit' | 'reset' } & Record<string, unknown>;
  return (
    <ButtonBase
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={mergedButtonRef}
      type={type}
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      css={styles}
      onClick={handleClick}
    >
      {content}
    </ButtonBase>
  );
});
