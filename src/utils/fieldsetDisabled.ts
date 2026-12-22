import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useIsoLayoutEffect } from './refs';

/**
 * Проверка наследования `disabled` от предка `<fieldset disabled>` по HTML Living Standard:
 * элементы внутри первого прямого `<legend>` отключённого fieldset не блокируются.
 */
export function isDisabledByFieldset(node: Element | null): boolean {
  let cur: Element | null = node?.parentElement ?? null;
  while (cur) {
    if (cur.tagName === 'FIELDSET' && (cur as HTMLFieldSetElement).disabled) {
      let firstLegend: Element | null = null;
      for (let child = cur.firstElementChild; child; child = child.nextElementSibling) {
        if (child.tagName === 'LEGEND') {
          firstLegend = child;
          break;
        }
      }
      if (!firstLegend || !firstLegend.contains(node)) return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

/** Отслеживает собственный `disabled` и динамическое наследование от `<fieldset disabled>`. */
export function useFieldsetDisabled(ref: RefObject<HTMLElement | null>, disabled?: boolean): boolean {
  const [inherited, setInherited] = useState(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const observedElRef = useRef<HTMLElement | null>(null);
  const hasFieldsetsRef = useRef(false);

  const disconnect = useCallback(() => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    observedElRef.current = null;
    hasFieldsetsRef.current = false;
  }, []);

  useEffect(() => disconnect, [disconnect]);

  useIsoLayoutEffect(() => {
    if (disabled) {
      if (observedElRef.current) disconnect();
      setInherited(false);
      return;
    }
    const el = ref.current;
    if (!el) {
      if (observedElRef.current) disconnect();
      setInherited(false);
      return;
    }
    if (el !== observedElRef.current) {
      disconnect();
      observedElRef.current = el;
      const fieldsets: HTMLElement[] = [];
      for (let cur = el.parentElement; cur; cur = cur.parentElement) {
        if (cur.tagName === 'FIELDSET') fieldsets.push(cur);
      }
      hasFieldsetsRef.current = fieldsets.length > 0;
      if (fieldsets.length && typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(() => setInherited(isDisabledByFieldset(el)));
        for (const fs of fieldsets) {
          observer.observe(fs, { attributes: true, attributeFilter: ['disabled'], childList: true });
        }
        observerRef.current = observer;
      }
      setInherited(fieldsets.length > 0 ? isDisabledByFieldset(el) : false);
    } else if (hasFieldsetsRef.current) {
      setInherited(isDisabledByFieldset(el));
    }
  });

  return Boolean(disabled) || inherited;
}
