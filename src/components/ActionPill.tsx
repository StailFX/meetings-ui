import { css } from '@emotion/react';
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { tokens as t, transition } from '../tokens';

export type ActionPillTone = 'pine' | 'neutral' | 'lime';

interface PillCommon {
  tone?: ActionPillTone;
  /** Иконка/символ справа, например «↗». Скрыта от скринридеров. */
  trailing?: ReactNode;
  leading?: ReactNode;
  children: ReactNode;
}

export type ActionPillProps =
  | (PillCommon & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { href?: undefined })
  | (PillCommon & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { href: string });

const pillCss = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid transparent;
  border-radius: ${t.radius.pill};
  font-family: ${t.font.sans};
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: ${transition(['background-color', 'border-color', 'color'], 'fast')};

  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${t.color.disabledBg};
    color: ${t.color.disabledInk};
    border-color: ${t.color.line};
    cursor: not-allowed;
  }
`;

const tones: Record<ActionPillTone, ReturnType<typeof css>> = {
  pine: css`
    background: ${t.color.pineSoft};
    color: ${t.color.pine};
    border-color: rgba(16, 63, 54, 0.14);
    &:hover:not(:disabled) {
      background: #d9e6dc;
      border-color: ${t.color.pine};
    }
  `,
  neutral: css`
    background: ${t.color.surface};
    color: ${t.color.ink};
    border-color: ${t.color.lineStrong};
    &:hover:not(:disabled) {
      border-color: ${t.color.pine};
      color: ${t.color.pine};
    }
  `,
  lime: css`
    background: ${t.color.lime};
    color: ${t.color.pineDeep};
    &:hover:not(:disabled) {
      background: #c9ef86;
    }
  `,
};

/** Компактная кнопка-ссылка для действий вроде «К цитате ↗» или «В повестку». */
export const ActionPill = forwardRef<HTMLButtonElement | HTMLAnchorElement, ActionPillProps>(function ActionPill(
  { tone = 'pine', trailing, leading, children, ...rest },
  ref,
) {
  const inner = (
    <>
      {leading && <span aria-hidden="true">{leading}</span>}
      <span>{children}</span>
      {trailing && <span aria-hidden="true">{trailing}</span>}
    </>
  );
  if (typeof rest.href === 'string') {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} ref={ref as Ref<HTMLAnchorElement>} css={[pillCss, tones[tone]]}>
        {inner}
      </a>
    );
  }
  const { type = 'button', ...btn } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button {...btn} type={type} ref={ref as Ref<HTMLButtonElement>} css={[pillCss, tones[tone]]}>
      {inner}
    </button>
  );
});
