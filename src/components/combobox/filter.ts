import { type KeyboardEvent, type ReactNode } from 'react';

export interface ComboboxOption<V extends string = string> {
  value: V;
  label: string;
  description?: ReactNode;
  /** Дополнительные слова для поиска. */
  keywords?: string[];
  disabled?: boolean;
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[_/]+/g, ' ');

export function defaultComboboxFilter<V extends string>(o: ComboboxOption<V>, q: string): boolean {
  const query = norm(q.trim());
  if (!query) return true;
  const hay = norm([o.label, o.value, ...(o.keywords ?? [])].join(' '));
  return query.split(/\s+/).every((part) => hay.includes(part));
}

export function stepEnabledOption<V extends string>(
  results: ReadonlyArray<ComboboxOption<V>>,
  from: number,
  dir: 1 | -1,
): number {
  const n = results.length;
  if (!n) return -1;
  for (let k = 1; k <= n; k++) {
    const i = (((from + dir * k) % n) + n) % n;
    if (!results[i].disabled) return i;
  }
  return -1;
}

export interface ComboboxKeyContext<V extends string> {
  open: boolean;
  active: number;
  dirty: boolean;
  results: ReadonlyArray<ComboboxOption<V>>;
  openList: (fallback?: number) => void;
  move: (i: number) => void;
  commit: (o: ComboboxOption<V> | undefined) => void;
  close: () => void;
  reset: () => void;
}

export function handleComboboxKeyDown<V extends string>(
  e: KeyboardEvent<HTMLInputElement>,
  ctx: ComboboxKeyContext<V>,
): void {
  const { open, active, dirty, results, openList, move, commit, close, reset } = ctx;
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      if (!open) openList(e.altKey ? undefined : stepEnabledOption(results, -1, 1));
      else move(stepEnabledOption(results, active, 1));
      break;
    case 'ArrowUp':
      e.preventDefault();
      if (!open) openList(stepEnabledOption(results, results.length, -1));
      else move(stepEnabledOption(results, active < 0 ? results.length : active, -1));
      break;
    case 'Enter':
      if (open) {
        e.preventDefault();
        const targetIndex = active >= 0 ? active : dirty ? stepEnabledOption(results, -1, 1) : -1;
        if (targetIndex >= 0) commit(results[targetIndex]);
      }
      break;
    case 'Escape':
      if (open) {
        e.preventDefault();
        close();
      }
      reset();
      break;
    case 'Tab':
      if (open && active >= 0 && dirty) commit(results[active]);
      else {
        close();
        reset();
      }
      break;
    default:
      break;
  }
}
