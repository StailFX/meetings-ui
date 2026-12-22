import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../utils';
import { badgeCss, listCss, panelCss, tabCss } from './tabs.styles';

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
              aria-controls={keepMounted || selected ? panelId(i) : undefined}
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
