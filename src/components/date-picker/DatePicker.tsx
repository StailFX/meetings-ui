import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { tokens as t } from '../../tokens';
import { controlCss } from '../../styles';
import { CalendarIcon } from '../../icons';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement } from '../../utils';
import { addMonths, formatRuDate, parseIsoDate, toIsoDate, todayYmd, type YMD } from '../../date';
import { FormField, type FieldBaseProps } from '../FormField';
import { CalendarGrid } from './CalendarGrid';
import { clampYmd, getMonthNavState, handleCalendarDialogKey, isYmdDisabled, nextDateForKey } from './calendarModel';
import { triggerCss } from './datePicker.styles';

export interface DatePickerProps extends FieldBaseProps {
  /** ISO YYYY-MM-DD или null. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Минимальная допустимая дата, ISO. */
  min?: string;
  /** Максимальная допустимая дата, ISO. */
  max?: string;
  /** Дополнительно запретить отдельные даты. */
  isDateDisabled?: (iso: string) => boolean;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  /** Переопределить «сегодня» (ISO), например для тестов. */
  today?: string;
  todayLabel?: string;
  clearLabel?: string;
  /** Скрыть кнопку «Очистить». */
  clearable?: boolean;
  'aria-label'?: string;
}

/** Свой календарь-попап по ARIA APG «Date Picker Dialog»: ru, неделя с понедельника. */
export function DatePicker({
  value, defaultValue = null, onChange, min, max, isDateDisabled, placeholder = 'Выберите дату',
  disabled: disabledProp, name, today: todayIso, todayLabel = 'Сегодня', clearLabel = 'Очистить',
  clearable = true, label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel,
}: DatePickerProps) {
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

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId, ...field }) => (
        <div ref={rootRef} css={{ position: 'relative' }}>
          <button
            {...field}
            ref={triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-labelledby={label != null ? `${labelId} ${field.id}-value` : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            disabled={disabled}
            css={[controlCss, triggerCss]}
            onClick={() => (open ? close() : openDialog())}
            onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openDialog(); } }}
          >
            <span id={`${field.id}-value`} css={!selected ? { color: t.color.subtle } : undefined}>
              {selected ? formatRuDate(selected) : placeholder}
            </span>
            <CalendarIcon css={{ color: t.color.pine, flex: 'none' }} />
          </button>
          {name && <input type="hidden" name={name} value={selected ? toIsoDate(selected) : ''} disabled={disabled} />}
          {open && (
            <CalendarGrid
              dialogRef={dialogRef} gridRef={gridRef} dialogId={dialogId} headingId={headingId}
              placement={placement} focused={focused} selected={selected} today={today}
              prevDisabled={prevDisabled} nextDisabled={nextDisabled} todayDisabled={isDisabled(today)}
              todayLabel={todayLabel} clearLabel={clearLabel} clearable={clearable} isDisabled={isDisabled}
              onPrevMonth={() => setFocused(clamp(addMonths(focused, -1)))}
              onNextMonth={() => setFocused(clamp(addMonths(focused, 1)))}
              onSelectDate={(c) => { setFocused(c); choose(c); }}
              onSelectToday={() => choose(today)}
              onClear={() => { setSelectedIso(null); close(); }}
              onGridKey={onGridKey}
              onDialogKey={(e) => handleCalendarDialogKey(e, dialogRef.current, () => close())}
            />
          )}
        </div>
      )}
    </FormField>
  );
}
