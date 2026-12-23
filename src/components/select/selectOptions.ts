import { type ReactNode } from 'react';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  /** Вторая строка в списке. */
  description?: ReactNode;
  disabled?: boolean;
}

export function findEnabledOptionIndex<V extends string>(
  options: ReadonlyArray<SelectOption<V>>,
  from: number,
  dir: 1 | -1,
): number {
  for (let i = from; i >= 0 && i < options.length; i += dir) {
    if (!options[i].disabled) return i;
  }
  return -1;
}

export function findPageOptionIndex<V extends string>(
  options: ReadonlyArray<SelectOption<V>>,
  active: number,
  dir: 1 | -1,
): number {
  if (dir === 1) {
    const target = Math.min(Math.max(active, 0) + 10, options.length - 1);
    const forward = findEnabledOptionIndex(options, target, 1);
    return forward >= 0 ? forward : findEnabledOptionIndex(options, target - 1, -1);
  }
  const target = Math.max(active - 10, 0);
  const backward = findEnabledOptionIndex(options, target, -1);
  return backward >= 0 ? backward : findEnabledOptionIndex(options, target + 1, 1);
}
