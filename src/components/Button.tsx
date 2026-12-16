import { css } from '@emotion/react';
import {
  forwardRef,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type Ref,
  type ReactNode,
} from 'react';
import { tokens as t, transition } from '../tokens';
import { mergeRefs, useFieldsetDisabled } from '../utils';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

const surfaceCss = css`
  appearance: none;
  box-sizing: border-box;
  background: transparent;
  border: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:disabled, &[aria-disabled='true'] { cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
  @media (forced-colors: active) {
    &:focus-visible { outline-color: Highlight; }
  }
`;

/** Для составных контролов с собственной раскладкой содержимого, например дней календаря. */
export const ButtonBase = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function ButtonBase({ type = 'button', ...props }, ref) {
    return <button type={type} {...props} ref={ref} css={surfaceCss} />;
  },
);

const iconCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: ${t.radius.sm};
  color: ${t.color.muted};
  @media (max-width: 900px), (pointer: coarse) { width: 44px; height: 44px; }
  &:hover:not(:disabled) { background: ${t.color.pineSoft}; color: ${t.color.pine}; }
  &:disabled { opacity: 0.55; }
`;

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }>(
  function IconButton(props, ref) {
    return <ButtonBase {...props} ref={ref} css={iconCss} />;
  },
);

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

const variants: Record<ButtonVariant, ReturnType<typeof css>> = {
  primary: css`
    background: ${t.color.pine};
    color: #fff;
    border-color: ${t.color.pine};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.pineHover};
      border-color: ${t.color.pineHover};
    }
    &:active:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.pineDeep};
    }
  `,
  secondary: css`
    background: ${t.color.surface};
    color: ${t.color.pine};
    border-color: ${t.color.lineStrong};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      border-color: ${t.color.pine};
      background: ${t.color.surfaceSoft};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${t.color.pine};
    border-color: transparent;
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.pineSoft};
    }
  `,
  danger: css`
    background: ${t.color.coral};
    color: #fff;
    border-color: ${t.color.coral};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.coralHover};
      border-color: ${t.color.coralHover};
    }
  `,
};

const baseCss = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: ${t.radius.sm};
  font-family: ${t.font.sans};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  @media (prefers-reduced-motion: no-preference) {
    transition: ${transition(['background-color', 'border-color', 'color', 'box-shadow'], 'hover')},
      ${transition('transform', 'press')};
    &:active:not(:disabled):not([aria-disabled='true']) { transform: translateY(1px); }
  }
  &[aria-busy='true'] > :not([data-progress]) { opacity: 0; }
  [data-progress] { position: absolute; inset: 0; display: grid; place-items: center; }

  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
  &:disabled,
  &[aria-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
    cursor: not-allowed;
    box-shadow: none;
  }
  &[aria-busy='true'] {
    cursor: progress;
  }
`;

const iconSlotCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
`;

function hasNode(node: ReactNode): boolean {
  return node != null && node !== false && node !== true && node !== '';
}

const sizes: Record<ButtonSize, ReturnType<typeof css>> = {
  sm: css`
    min-height: ${t.control.heightSm};
    padding: 6px 12px;
    font-size: ${t.font.size.sm};
  `,
  md: css`
    min-height: ${t.control.heightMd};
    padding: 9px 16px;
    font-size: ${t.font.size.md};
  `,
};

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
  const fieldsetDisabled = useFieldsetDisabled(buttonRef, rest.as === 'a' ? false : disabled);
  const inactive = Boolean(disabled || loading || (rest.as !== 'a' && fieldsetDisabled));
  const styles = [baseCss, sizes[size], variants[variant], fullWidth && css({ width: '100%' })];
  const content = (
    <>
      {hasNode(iconLeft) && <span css={iconSlotCss}>{iconLeft}</span>}
      {hasNode(children) && <span>{children}</span>}
      {hasNode(iconRight) && <span css={iconSlotCss}>{iconRight}</span>}
      {loading && <span data-progress=""><Spinner size={size === 'sm' ? 14 : 16} /></span>}
      {loading && (
        <span css={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {loadingLabel}
        </span>
      )}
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
  const { as: _as, type = 'button', ...buttonRest } = rest as { as?: 'button'; type?: 'button' | 'submit' | 'reset' } & Record<
    string,
    unknown
  >;
  return (
    <ButtonBase
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={mergeRefs(ref as Ref<HTMLButtonElement>, buttonRef)}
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
