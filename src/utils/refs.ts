import { useEffect, useLayoutEffect, useMemo, useRef, type Ref, type RefObject } from 'react';

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') ref(node);
      else (ref as { current: T | null }).current = node;
    }
  };
}

export function useMergedRefs<T>(...refs: Array<Ref<T> | undefined>): (node: T | null) => void {
  return useMemo(() => mergeRefs(...refs), refs);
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
  const refsRef = useRef(refs);
  useIsoLayoutEffect(() => {
    handlerRef.current = handler;
    refsRef.current = refs;
  });
  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (refsRef.current.some((ref) => ref.current && ref.current.contains(target))) return;
      handlerRef.current();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [enabled]);
}
