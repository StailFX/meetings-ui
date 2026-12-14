import { css } from '@emotion/react';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';
import { useControllableState } from '../utils';

export interface TabItem<V extends string = string> {
  value: V;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  /** Счётчик/бейдж справа от названия. */
  badge?: ReactNode;
}

export interface TabsProps<V extends string = string> {
  items: ReadonlyArray<TabItem<V>>;
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  /** automatic — вкладка активируется стрелками; manual — Enter/Space. */
  activation?: 'automatic' | 'manual';
  'aria-label'?: string;
  className?: string;
  /** Не размонтировать неактивные панели (сохранить состояние). */
  keepMounted?: boolean;
}

const listCss = css`
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid ${t.color.line};
  scrollbar-width: none;
`;
const tabCss = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: ${t.color.muted};
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  transition: ${transition('color', 'fast')};

  &::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${t.color.pine};
    transform: scaleX(0);
    transition: ${transition('transform', 'base')};
  }
  &:hover:not(:disabled) {
    color: ${t.color.ink};
  }
  &[aria-selected='true'] {
    color: ${t.color.pine};
  }
  &[aria-selected='true']::after {
    transform: scaleX(1);
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: -2px;
    border-radius: ${t.radius.xs};
  }
  &:disabled {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
const badgeCss = css`
  padding: 1px 7px;
  border-radius: ${t.radius.pill};
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: ${t.font.size.xs};
`;
const panelCss = css`
  padding-top: 16px;
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
    border-radius: ${t.radius.xs};
  }
`;

/** Вкладки (APG Tabs): стрелки, Home/End, roving tabindex. */
export function Tabs<V extends string = string>({
  items,
  value,
  defaultValue,
  onChange,
  activation = 'automatic',
  'aria-label': ariaLabel,
  className,
  keepMounted = false,
}: TabsProps<V>) {
  const firstEnabled = items.find((i) => !i.disabled)?.value;
  const [current, setCurrent] = useControllableState<V | undefined>(value, defaultValue ?? firstEnabled, (v) => {
    if (v !== undefined) onChange?.(v);
  });
  const uid = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = (i: number) => `${uid}-panel-${i}`;

  const tabbableValue = items.some((i) => i.value === current && !i.disabled) ? current : firstEnabled;

  const focusAt = (i: number) => {
    if (!items[i] || items[i].disabled) return;
    refs.current[i]?.focus();
    if (activation === 'automatic') setCurrent(items[i].value);
  };
  const nextEnabled = (from: number, dir: 1 | -1) => {
    const n = items.length;
    for (let k = 1; k <= n; k++) {
      const i = (((from + dir * k) % n) + n) % n;
      if (!items[i].disabled) return i;
    }
    return from;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let target: number | null = null;
    if (e.key === 'ArrowRight') target = nextEnabled(i, 1);
    else if (e.key === 'ArrowLeft') target = nextEnabled(i, -1);
    else if (e.key === 'Home') target = nextEnabled(-1, 1);
    else if (e.key === 'End') target = nextEnabled(items.length, -1);
    if (target !== null) {
      e.preventDefault();
      focusAt(target);
    }
  };

  return (
    <div className={className}>
      <div role="tablist" aria-label={ariaLabel} css={listCss}>
        {items.map((item, i) => {
          const selected = item.value === current;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={tabId(i)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId(i)}
              tabIndex={!item.disabled && item.value === tabbableValue ? 0 : -1}
              disabled={item.disabled}
              css={tabCss}
              onClick={() => setCurrent(item.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {item.label}
              {item.badge != null && <span css={badgeCss}>{item.badge}</span>}
            </button>
          );
        })}
      </div>
      {items.map((item, i) => {
        const selected = item.value === current;
        if (!selected && !keepMounted) return null;
        return (
          <div key={item.value} id={panelId(i)} role="tabpanel" aria-labelledby={tabId(i)} tabIndex={0} hidden={!selected} css={panelCss}>
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
