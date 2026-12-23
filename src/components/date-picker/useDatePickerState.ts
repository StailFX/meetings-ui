import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { addMonths, parseIsoDate, toIsoDate, todayYmd, type YMD } from '../../date';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement } from '../../utils';
import { clampYmd, getMonthNavState, handleCalendarDialogKey, isYmdDisabled, nextDateForKey } from './calendarModel';

export interface UseDatePickerOptions {
  value?: string | null;
  defaultValue: string | null;
  onChange?: (value: string | null) => void;
  min?: string;
  max?: string;
  isDateDisabled?: (iso: string) => boolean;
  disabled?: boolean;
  today?: string;
}

export function useDatePickerState({
  value, defaultValue, onChange, min, max, isDateDisabled, disabled: disabledProp, today: todayIso,
}: UseDatePickerOptions) {
  const [selectedIso, setSelectedIso] = useControllableState<string | null>(value, defaultValue, onChange);
  const selected = parseIsoDate(selectedIso);
  const today = parseIsoDate(todayIso) ?? todayYmd();
  const minY = parseIsoDate(min);
  const maxY = parseIsoDate(max);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState<YMD>(selected ?? today);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const focusGrid = useRef(false);
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const uid = useId();
  const headingId = `${uid}-heading`;
  const dialogId = `${uid}-dialog`;
  const placement = usePopoverPlacement(triggerRef, open, 380);

  const isDisabled = (v: YMD) => isYmdDisabled(v, { minY, maxY, isDateDisabled });
  const clamp = (v: YMD) => clampYmd(v, minY, maxY);
  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useOutsideClick([rootRef], () => close(false), open);

  useEffect(() => {
    if (disabled && open) {
      focusGrid.current = false;
      setOpen(false);
      return;
    }
    if (!open || !focusGrid.current) return;
    focusGrid.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [disabled, open, focused]);

  const openDialog = () => {
    if (disabled) return;
    setFocused(clamp(selected ?? today));
    focusGrid.current = true;
    setOpen(true);
  };
  const choose = (v: YMD) => {
    if (disabled || isDisabled(v)) return;
    setSelectedIso(toIsoDate(v));
    close();
  };
  const onGridKey = (e: KeyboardEvent<HTMLTableElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(focused);
      return;
    }
    const next = nextDateForKey(focused, e.key, e.shiftKey);
    if (!next) return;
    e.preventDefault();
    setFocused(clamp(next));
    focusGrid.current = true;
  };
  const { prevDisabled, nextDisabled } = getMonthNavState(focused, minY, maxY);

  return {
    selected, today, open, focused, disabled, headingId, dialogId, placement,
    rootRef, triggerRef, dialogRef, gridRef, prevDisabled, nextDisabled, isDisabled,
    openDialog, close, onGridKey,
    onPrevMonth: () => setFocused(clamp(addMonths(focused, -1))),
    onNextMonth: () => setFocused(clamp(addMonths(focused, 1))),
    onSelectDate: (c: YMD) => { setFocused(c); choose(c); },
    onSelectToday: () => choose(today),
    onClear: () => { setSelectedIso(null); close(); },
    onDialogKey: (e: KeyboardEvent<HTMLDivElement>) => handleCalendarDialogKey(e, dialogRef.current, () => close()),
  };
}
