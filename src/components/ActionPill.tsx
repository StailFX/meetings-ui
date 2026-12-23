import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { pillCss, tones, type ActionPillTone } from './actionPill.styles';

export type { ActionPillTone } from './actionPill.styles';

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
