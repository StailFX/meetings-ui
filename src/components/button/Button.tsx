import { css } from '@emotion/react';
import {
  forwardRef,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type Ref,
} from 'react';
import { useFieldsetDisabled, useMergedRefs } from '../../utils';
import { baseCss } from './button.styles';
import { sizes, variants } from './buttonVariants.styles';
import { ButtonContent } from './ButtonContent';
import { ButtonBase } from './IconButton';
import type { ButtonCommonProps, ButtonProps } from './types';

export type { ButtonAsButtonProps, ButtonAsLinkProps, ButtonProps, ButtonSize, ButtonVariant } from './types';

/**
 * Кнопка. Disabled реализован через aria-disabled, чтобы кнопка оставалась
 * в фокусе и подсказка о причине читалась скринридером.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = 'primary', size = 'md', loading = false, loadingLabel = 'Загрузка',
    fullWidth, iconLeft, iconRight, children, disabled, onClick, ...rest
  } = props as ButtonCommonProps & {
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
    <ButtonContent
      iconLeft={iconLeft} iconRight={iconRight} loading={loading} loadingLabel={loadingLabel} size={size}
    >
      {children}
    </ButtonContent>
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
