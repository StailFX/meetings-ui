import { type KeyboardEvent } from 'react';
import { isPrintableKey } from '../../utils';
import { findEnabledOptionIndex, findPageOptionIndex, type SelectOption } from './selectOptions';

export { findEnabledOptionIndex } from './selectOptions';
export type { SelectOption } from './selectOptions';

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

function handleClosedKey<V extends string>(
  e: KeyboardEvent<HTMLDivElement>,
  ctx: SelectKeyContext<V>,
  first: () => number,
  last: () => number,
): void {
  const { selectedIndex, openList, typeahead } = ctx;
  const k = e.key;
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
}

export function handleSelectKeyDown<V extends string>(
  e: KeyboardEvent<HTMLDivElement>,
  ctx: SelectKeyContext<V>,
): void {
  const { isDisabled, open, active, options, move, commit, close, typeahead } = ctx;
  if (isDisabled) return;
  const first = () => findEnabledOptionIndex(options, 0, 1);
  const last = () => findEnabledOptionIndex(options, options.length - 1, -1);

  if (!open) {
    handleClosedKey(e, ctx, first, last);
    return;
  }

  switch (e.key) {
    case 'ArrowDown': {
      e.preventDefault();
      if (e.altKey) return;
      const n = findEnabledOptionIndex(options, active + 1, 1);
      if (n >= 0) move(n);
      break;
    }
    case 'ArrowUp': {
      e.preventDefault();
      if (e.altKey) { commit(active); close(); return; }
      const n = findEnabledOptionIndex(options, active - 1, -1);
      if (n >= 0) move(n);
      break;
    }
    case 'Home': e.preventDefault(); move(first()); break;
    case 'End': e.preventDefault(); move(last()); break;
    case 'PageDown':
    case 'PageUp': {
      e.preventDefault();
      const n = findPageOptionIndex(options, active, e.key === 'PageDown' ? 1 : -1);
      if (n >= 0) move(n);
      break;
    }
    case 'Enter':
    case ' ': e.preventDefault(); commit(active); close(); break;
    case 'Escape': e.preventDefault(); close(); break;
    case 'Tab': close(); break;
    default:
      if (isPrintableKey(e)) {
        e.preventDefault();
        const i = typeahead(e.key, active);
        if (i >= 0) move(i);
      }
  }
}
