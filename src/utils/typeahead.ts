import { useEffect, useRef } from 'react';

/** Type-ahead: накапливает символы 500 мс и ищет совпадение по префиксу. */
export function useTypeahead<T>(items: T[], getText: (item: T) => string, isDisabled: (item: T) => boolean) {
  const buffer = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reset = () => {
    clearTimeout(timer.current);
    buffer.current = '';
  };
  const match = (char: string, fromIndex: number): number => {
    clearTimeout(timer.current);
    buffer.current += char.toLowerCase();
    timer.current = setTimeout(() => {
      buffer.current = '';
    }, 500);
    const q = buffer.current;
    const n = items.length;
    const allSame = q.split('').every((c) => c === q[0]);
    const search = allSame ? q[0] : q;
    const start = allSame || q.length === 1 ? fromIndex + 1 : fromIndex;
    for (let i = 0; i < n; i++) {
      const idx = (start + i + n) % n;
      const item = items[idx];
      if (!isDisabled(item) && getText(item).toLowerCase().startsWith(search)) return idx;
    }
    return -1;
  };
  return Object.assign(match, { reset });
}

export function isPrintableKey(e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean }) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}
