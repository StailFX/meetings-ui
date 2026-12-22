import { type KeyboardEvent } from 'react';
import { addDays, addMonths, compareYmd, daysInMonth, toIsoDate, weekdayMon, type YMD } from '../../date';

export interface DateBounds {
  minY: YMD | null;
  maxY: YMD | null;
  isDateDisabled?: (iso: string) => boolean;
}

export function isYmdDisabled(v: YMD, { minY, maxY, isDateDisabled }: DateBounds): boolean {
  return (
    (minY != null && compareYmd(v, minY) < 0) ||
    (maxY != null && compareYmd(v, maxY) > 0) ||
    Boolean(isDateDisabled?.(toIsoDate(v)))
  );
}

export function clampYmd(v: YMD, minY: YMD | null, maxY: YMD | null): YMD {
  if (minY && compareYmd(v, minY) < 0) return minY;
  if (maxY && compareYmd(v, maxY) > 0) return maxY;
  return v;
}

/** Сетка 6×7, чтобы высота календаря не прыгала между месяцами. */
export function buildCalendarRows(focused: YMD): Array<Array<YMD | null>> {
  const first: YMD = { y: focused.y, m: focused.m, d: 1 };
  const lead = weekdayMon(first);
  const dim = daysInMonth(focused.y, focused.m);
  const cells: Array<YMD | null> = [];
  for (let i = 0; i < 42; i++) {
    const d = i - lead + 1;
    cells.push(d >= 1 && d <= dim ? { y: focused.y, m: focused.m, d } : null);
  }
  return Array.from({ length: 6 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}

export function getMonthNavState(focused: YMD, minY: YMD | null, maxY: YMD | null) {
  const first: YMD = { y: focused.y, m: focused.m, d: 1 };
  const prevMonthLast = addDays(first, -1);
  const nextMonthFirst = addMonths(first, 1);
  return {
    prevDisabled: minY != null && compareYmd(prevMonthLast, minY) < 0,
    nextDisabled: maxY != null && compareYmd(nextMonthFirst, maxY) > 0,
  };
}

export function nextDateForKey(focused: YMD, key: string, shiftKey: boolean): YMD | null {
  switch (key) {
    case 'ArrowRight':
      return addDays(focused, 1);
    case 'ArrowLeft':
      return addDays(focused, -1);
    case 'ArrowDown':
      return addDays(focused, 7);
    case 'ArrowUp':
      return addDays(focused, -7);
    case 'Home':
      return addDays(focused, -weekdayMon(focused));
    case 'End':
      return addDays(focused, 6 - weekdayMon(focused));
    case 'PageUp':
      return addMonths(focused, shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(focused, shiftKey ? 12 : 1);
    default:
      return null;
  }
}

export function handleCalendarDialogKey(
  e: KeyboardEvent<HTMLDivElement>,
  dialogEl: HTMLDivElement | null,
  onClose: () => void,
): void {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    onClose();
    return;
  }
  if (e.key === 'Tab' && dialogEl) {
    const nodes = Array.from(dialogEl.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]'));
    if (!nodes.length) return;
    if (e.shiftKey && document.activeElement === nodes[0]) {
      e.preventDefault();
      nodes[nodes.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === nodes[nodes.length - 1]) {
      e.preventDefault();
      nodes[0].focus();
    }
  }
}
