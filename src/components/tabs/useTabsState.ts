import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../utils';

export interface TabItem<V extends string = string> {
  value: V;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  /** Счётчик/бейдж справа от названия. */
  badge?: ReactNode;
}

export interface UseTabsOptions<V extends string> {
  items: ReadonlyArray<TabItem<V>>;
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  activation: 'automatic' | 'manual';
}

export function useTabsState<V extends string>({
  items, value, defaultValue, onChange, activation,
}: UseTabsOptions<V>) {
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

  return { current, setCurrent, refs, tabId, panelId, tabbableValue, onKeyDown };
}
