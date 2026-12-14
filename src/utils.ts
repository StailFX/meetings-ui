import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Ref, type RefObject } from 'react';

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** controlled/uncontrolled-состояние в стиле Radix. */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [current, set];
}

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') ref(node);
      else (ref as { current: T | null }).current = node;
    }
  };
}

export function joinIds(...ids: Array<string | undefined | false>): string | undefined {
  const s = ids.filter(Boolean).join(' ');
  return s || undefined;
}

/** Закрытие по клику вне набора элементов. */
export function useOutsideClick(
  refs: Array<RefObject<HTMLElement | null>>,
  handler: () => void,
  enabled: boolean,
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node | null;
      if (!t) return;
      if (refs.some((r) => r.current && r.current.contains(t))) return;
      handlerRef.current();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}

/** Открывать попап вверх, если снизу не хватает места. */
export function usePopoverPlacement(
  anchor: RefObject<HTMLElement | null>,
  open: boolean,
  estimatedHeight = 320,
): 'bottom' | 'top' {
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  useIsoLayoutEffect(() => {
    if (!open || !anchor.current || typeof window === 'undefined') return;
    const trigger = anchor.current;
    const container = trigger.parentElement;
    const viewport = window.visualViewport;
    const update = () => {
      const rect = trigger.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const inset = parseFloat(getComputedStyle(trigger).getPropertyValue('--replica-sticky-height')) || 0;
      const below = top + (viewport?.height ?? window.innerHeight) - rect.bottom;
      const above = rect.top - Math.max(top, inset);
      const flip = below < estimatedHeight && above > below;
      setPlacement(flip ? 'top' : 'bottom');
      const space = Math.max(80, Math.floor(flip ? above : below) - 12);
      container?.style.setProperty('--replica-list-space', `${space}px`);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
      viewport?.removeEventListener('resize', update);
      viewport?.removeEventListener('scroll', update);
      container?.style.removeProperty('--replica-list-space');
    };
  }, [open, anchor, estimatedHeight]);
  return placement;
}

/** Type-ahead: накапливает символы 500 мс и ищет совпадение по префиксу. */
export function useTypeahead<T>(items: T[], getText: (item: T) => string, isDisabled: (item: T) => boolean) {
  const buffer = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (char: string, fromIndex: number): number => {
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
}

export function isPrintableKey(e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean }) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}
