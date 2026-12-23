import { tokens as t } from '../../tokens';
import { controlCss } from '../../styles';
import { CalendarIcon } from '../../icons';
import { formatRuDate, toIsoDate } from '../../date';
import { FormField, type FieldBaseProps } from '../FormField';
import { CalendarGrid } from './CalendarGrid';
import { triggerCss } from './datePicker.styles';
import { useDatePickerState } from './useDatePickerState';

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
  const s = useDatePickerState({ value, defaultValue, onChange, min, max, isDateDisabled, disabled: disabledProp, today: todayIso });

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId, ...field }) => (
        <div ref={s.rootRef} css={{ position: 'relative' }}>
          <button
            {...field}
            ref={s.triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={s.open}
            aria-controls={s.open ? s.dialogId : undefined}
            aria-labelledby={label != null ? `${labelId} ${field.id}-value` : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            disabled={s.disabled}
            css={[controlCss, triggerCss]}
            onClick={() => (s.open ? s.close() : s.openDialog())}
            onKeyDown={(e) => { if (e.key === 'ArrowDown' && !s.open) { e.preventDefault(); s.openDialog(); } }}
          >
            <span id={`${field.id}-value`} css={!s.selected ? { color: t.color.subtle } : undefined}>
              {s.selected ? formatRuDate(s.selected) : placeholder}
            </span>
            <CalendarIcon css={{ color: t.color.pine, flex: 'none' }} />
          </button>
          {name && <input type="hidden" name={name} value={s.selected ? toIsoDate(s.selected) : ''} disabled={s.disabled} />}
          {s.open && (
            <CalendarGrid
              dialogRef={s.dialogRef} gridRef={s.gridRef} dialogId={s.dialogId} headingId={s.headingId}
              placement={s.placement} focused={s.focused} selected={s.selected} today={s.today}
              prevDisabled={s.prevDisabled} nextDisabled={s.nextDisabled} todayDisabled={s.isDisabled(s.today)}
              todayLabel={todayLabel} clearLabel={clearLabel} clearable={clearable} isDisabled={s.isDisabled}
              onPrevMonth={s.onPrevMonth} onNextMonth={s.onNextMonth} onSelectDate={s.onSelectDate}
              onSelectToday={s.onSelectToday} onClear={s.onClear} onGridKey={s.onGridKey} onDialogKey={s.onDialogKey}
            />
          )}
        </div>
      )}
    </FormField>
  );
}
