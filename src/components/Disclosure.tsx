import { css } from '@emotion/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';
import { ChevronDown } from '../icons';
import { useControllableState } from '../utils';

export interface DisclosureProps {
  /** Содержимое кнопки-заголовка. */
  summary: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Уровень заголовка-обёртки кнопки (h2…h6) или без заголовка. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
  variant?: 'card' | 'plain';
}

const rootCss = css`
  font-family: ${t.font.sans};
  &[data-variant='card'] {
    border: 1px solid ${t.color.line};
    border-radius: ${t.radius.md};
    background: ${t.color.surface};
  }
`;
const buttonCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 12px 14px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: ${t.color.ink};
  font: inherit;
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
  text-align: left;
  cursor: pointer;
  &:hover:not(:disabled) {
    color: ${t.color.pine};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
  svg {
    flex: none;
    color: ${t.color.muted};
    transition: ${transition('transform', 'base')};
  }
  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`;
/* Раскрытие через grid-template-rows 0fr → 1fr; visibility убирает скрытый контент из фокуса и a11y-дерева. */
const panelCss = css`
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows ${'240ms'} cubic-bezier(0.2, 0, 0, 1),
    visibility 0s linear 240ms;
  &[data-open='true'] {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows ${'240ms'} cubic-bezier(0.2, 0, 0, 1),
      visibility 0s linear 0s;
  }
  & > div {
    min-height: 0;
    overflow: hidden;
  }
`;
const innerCss = css`
  padding: 0 14px 14px;
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
`;

/** Раскрывающийся блок (APG Disclosure) без details/summary, анимация grid-template-rows. */
export function Disclosure({
  summary,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  headingLevel,
  className,
  variant = 'card',
}: DisclosureProps) {
  const [isOpen, setOpen] = useControllableState<boolean>(open, defaultOpen, onOpenChange);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (isOpen) el.removeAttribute('inert');
    else el.setAttribute('inert', '');
  }, [isOpen]);
  const buttonId = `${uid}-button`;
  const button = (
    <button
      id={buttonId}
      type="button"
      aria-expanded={isOpen}
      aria-controls={panelId}
      disabled={disabled}
      css={buttonCss}
      onClick={() => setOpen(!isOpen)}
    >
      <span>{summary}</span>
      <ChevronDown />
    </button>
  );
  const Heading = headingLevel ? (`h${headingLevel}` as const) : null;
  return (
    <div css={rootCss} className={className} data-variant={variant}>
      {Heading ? <Heading css={{ margin: 0, font: 'inherit' }}>{button}</Heading> : button}
      <div id={panelId} role="region" aria-labelledby={buttonId} data-open={isOpen} css={panelCss} ref={panelRef}>
        <div>
          <div css={[innerCss, variant === 'plain' && { padding: '0 0 8px' }]}>{children}</div>
        </div>
      </div>
    </div>
  );
}
