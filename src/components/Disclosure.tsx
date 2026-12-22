import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronDown } from '../icons';
import { useControllableState, useFieldsetDisabled } from '../utils';
import { buttonCss, innerCss, panelCss, rootCss } from './disclosure.styles';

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
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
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
      disabled={isDisabled}
      css={buttonCss}
      onClick={() => !isDisabled && setOpen(!isOpen)}
    >
      <span>{summary}</span>
      <ChevronDown />
    </button>
  );
  const Heading = headingLevel ? (`h${headingLevel}` as const) : null;
  return (
    <div ref={rootRef} css={rootCss} className={className} data-variant={variant}>
      {Heading ? <Heading css={{ margin: 0, font: 'inherit' }}>{button}</Heading> : button}
      <div id={panelId} role="region" aria-labelledby={buttonId} data-open={isOpen} css={panelCss} ref={panelRef}>
        <div>
          <div css={[innerCss, variant === 'plain' && { padding: '0 0 8px' }]}>{children}</div>
        </div>
      </div>
    </div>
  );
}
