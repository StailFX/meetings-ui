import { type RefObject } from 'react';
import { isDisabledByFieldset } from '../../utils';

const FOCUSABLE =
  'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]:not([tabindex="-1"])';

export function isFocusableElement(el: HTMLElement, boundary: HTMLElement | null): boolean {
  if (el.hasAttribute('disabled')) return false;
  if (el.tabIndex < 0 || el.getAttribute('tabindex') === '-1') return false;
  if (el.closest('[inert], [hidden]')) return false;
  if (isDisabledByFieldset(el)) return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    let cur: HTMLElement | null = el.parentElement;
    while (cur && cur !== boundary) {
      const pcs = window.getComputedStyle(cur);
      if (pcs.display === 'none' || pcs.visibility === 'hidden') return false;
      cur = cur.parentElement;
    }
  }
  return true;
}

export function getFocusableElements(root: HTMLElement | null, boundary: HTMLElement | null = root): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => isFocusableElement(el, boundary));
}

export function findInitialFocusTarget(
  panel: HTMLElement | null,
  initialFocusRef?: RefObject<HTMLElement | null>,
): HTMLElement | null {
  const autoFocus = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? null;
  const bodyRoot = panel?.querySelector<HTMLElement>('[data-dialog-body]') ?? null;
  return (
    initialFocusRef?.current ??
    (autoFocus && isFocusableElement(autoFocus, panel) ? autoFocus : null) ??
    getFocusableElements(bodyRoot, panel)[0] ??
    getFocusableElements(panel, panel)[0] ??
    panel
  );
}

export function trapDialogTabKey(e: KeyboardEvent, panel: HTMLElement): void {
  const nodes = getFocusableElements(panel, panel);
  if (!nodes.length) {
    e.preventDefault();
    panel.focus();
    return;
  }
  const active = document.activeElement as HTMLElement | null;
  const idx = active ? nodes.indexOf(active) : -1;
  e.preventDefault();
  if (idx < 0) {
    (e.shiftKey ? nodes[nodes.length - 1] : nodes[0]).focus();
    return;
  }
  const nextIdx = e.shiftKey ? (idx - 1 + nodes.length) % nodes.length : (idx + 1) % nodes.length;
  nodes[nextIdx].focus();
}
