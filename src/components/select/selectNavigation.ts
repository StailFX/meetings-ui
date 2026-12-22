import { type KeyboardEvent, type ReactNode } from 'react';
import { isPrintableKey } from '../../utils';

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

export interface SelectKeyContext<V extends string> {
  isDisabled: boolean;
  open: boolean;
  active: number;
  selectedIndex: number;
  options: ReadonlyArray<SelectOption<V>>;
  openList: (at?: number) => void;
  move: (i: number) => void;
  commit: (i: number) => void;
  close: () => void;
  typeahead: (char: string, fromIndex: number) => number;
}

export function handleSelectKeyDown<V extends string>(
  e: KeyboardEvent<HTMLDivElement>,
  ctx: SelectKeyContext<V>,
): void {
  const { isDisabled, open, active, selectedIndex, options, openList, move, commit, close, typeahead } = ctx;
  if (isDisabled) return;
  const k = e.key;
  const first = () => findEnabledOptionIndex(options, 0, 1);
  const last = () => findEnabledOptionIndex(options, options.length - 1, -1);

  if (!open) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) {
      e.preventDefault();
      if (k === 'ArrowUp' && selectedIndex < 0) openList(last());
      else openList();
    } else if (k === 'Home') {
      e.preventDefault();
      openList(first());
    } else if (k === 'End') {
      e.preventDefault();
      openList(last());
    } else if (isPrintableKey(e)) {
      e.preventDefault();
      const i = typeahead(e.key, selectedIndex);
      openList(i >= 0 ? i : undefined);
    }
    return;
  }

  switch (k) {
    case 'ArrowDown': {
      e.preventDefault();
      if (e.altKey) return;
      const n = findEnabledOptionIndex(options, active + 1, 1);
      if (n >= 0) move(n);
      break;
    }
    case 'ArrowUp': {
      e.preventDefault();
      if (e.altKey) {
        commit(active);
        close();
        return;
      }
      const n = findEnabledOptionIndex(options, active - 1, -1);
      if (n >= 0) move(n);
      break;
    }
    case 'Home':
      e.preventDefault();
      move(first());
      break;
    case 'End':
      e.preventDefault();
      move(last());
      break;
    case 'PageDown': {
      e.preventDefault();
      const target = Math.min(Math.max(active, 0) + 10, options.length - 1);
      const forward = findEnabledOptionIndex(options, target, 1);
      const n = forward >= 0 ? forward : findEnabledOptionIndex(options, target - 1, -1);
      if (n >= 0) move(n);
      break;
    }
    case 'PageUp': {
      e.preventDefault();
      const target = Math.max(active - 10, 0);
      const backward = findEnabledOptionIndex(options, target, -1);
      const n = backward >= 0 ? backward : findEnabledOptionIndex(options, target + 1, 1);
      if (n >= 0) move(n);
      break;
    }
    case 'Enter':
    case ' ':
      e.preventDefault();
      commit(active);
      close();
      break;
    case 'Escape':
      e.preventDefault();
      close();
      break;
    case 'Tab':
      close();
      break;
    default:
      if (isPrintableKey(e)) {
        e.preventDefault();
        const i = typeahead(e.key, active);
        if (i >= 0) move(i);
      }
  }
}
