import { useState, type RefObject } from 'react';
import { useIsoLayoutEffect } from './refs';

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
    const popup = container?.querySelector<HTMLElement>(':scope > [data-placement]');
    // The top layer escapes clipped cards without changing DOM ownership or Tab order.
    if (popup?.showPopover) {
      popup.setAttribute('popover', 'manual');
      try {
        popup.showPopover();
      } catch (error) {
        popup.removeAttribute('popover');
        if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
      }
    }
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
      if (!popup?.hasAttribute('popover')) return;
      const calendar = popup.getAttribute('role') === 'dialog';
      if (calendar && window.matchMedia('(max-width: 900px), (max-height: 740px)').matches) {
        popup.style.removeProperty('inset');
        return;
      }
      const left = viewport?.offsetLeft ?? 0;
      const width = Math.min(calendar ? 296 : rect.width, (viewport?.width ?? window.innerWidth) - 16);
      const x = Math.max(left + 8, Math.min(rect.left, left + (viewport?.width ?? window.innerWidth) - width - 8));
      if (!calendar) popup.style.width = `${width}px`;
      const minY = Math.max(top, inset) + 6;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      const maxY = Math.max(minY, top + viewportHeight - popup.offsetHeight - 6);
      const y = flip ? rect.top - popup.offsetHeight - 6 : rect.bottom + 6;
      const clampedY = Math.min(Math.max(minY, y), maxY);
      popup.style.inset = `${clampedY}px auto auto ${x}px`;
    };
    update();
    window.addEventListener('resize', update);
    const onScroll = (event: Event) => {
      if (!(event.target instanceof Node) || !popup?.contains(event.target)) update();
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(trigger);
    if (popup) observer?.observe(popup);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    viewport?.addEventListener('resize', update);
    viewport?.addEventListener('scroll', update);
    return () => {
      window.removeEventListener('resize', update);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll, true);
      if (popup?.isConnected && popup.hasAttribute('popover')) {
        try {
          popup.hidePopover();
        } catch (error) {
          if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
        }
        popup.removeAttribute('popover');
      }
      popup?.style.removeProperty('width');
      popup?.style.removeProperty('inset');
      viewport?.removeEventListener('resize', update);
      viewport?.removeEventListener('scroll', update);
      container?.style.removeProperty('--replica-list-space');
    };
  }, [open, anchor, estimatedHeight]);
  return placement;
}
