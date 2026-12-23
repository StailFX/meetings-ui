import { type KeyboardEvent, type RefObject } from 'react';
import { RU_WEEKDAYS, RU_WEEKDAYS_SHORT, type YMD } from '../../date';
import { CalendarDayCell } from './CalendarDayCell';
import { CalendarHeader } from './CalendarHeader';
import { gridCss } from './calendarGrid.styles';
import { buildCalendarRows } from './calendarModel';
import { dialogCss, footCss, textBtnCss } from './datePicker.styles';

export interface CalendarGridProps {
  dialogRef: RefObject<HTMLDivElement>;
  gridRef: RefObject<HTMLTableElement>;
  dialogId: string;
  headingId: string;
  placement: 'bottom' | 'top';
  focused: YMD;
  selected: YMD | null;
  today: YMD;
  prevDisabled: boolean;
  nextDisabled: boolean;
  todayDisabled: boolean;
  todayLabel: string;
  clearLabel: string;
  clearable: boolean;
  isDisabled: (v: YMD) => boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (v: YMD) => void;
  onSelectToday: () => void;
  onClear: () => void;
  onGridKey: (e: KeyboardEvent<HTMLTableElement>) => void;
  onDialogKey: (e: KeyboardEvent<HTMLDivElement>) => void;
}

export function CalendarGrid({
  dialogRef, gridRef, dialogId, headingId, placement, focused, selected, today,
  prevDisabled, nextDisabled, todayDisabled, todayLabel, clearLabel, clearable,
  isDisabled, onPrevMonth, onNextMonth, onSelectDate, onSelectToday, onClear, onGridKey, onDialogKey,
}: CalendarGridProps) {
  const rows = buildCalendarRows(focused);
  return (
    <div
      ref={dialogRef}
      id={dialogId}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      data-placement={placement}
      css={dialogCss}
      onKeyDown={onDialogKey}
    >
      <CalendarHeader
        headingId={headingId} focused={focused}
        prevDisabled={prevDisabled} nextDisabled={nextDisabled}
        onPrevMonth={onPrevMonth} onNextMonth={onNextMonth}
      />
      <table ref={gridRef} role="grid" aria-labelledby={headingId} css={gridCss} onKeyDown={onGridKey}>
        <thead>
          <tr>
            {RU_WEEKDAYS_SHORT.map((w, i) => (
              <th key={w} scope="col" abbr={RU_WEEKDAYS[i]} data-weekend={i >= 5}>
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) => (
                <CalendarDayCell
                  key={i} date={c} weekdayIndex={i} focused={focused} selected={selected}
                  today={today} isDisabled={isDisabled} onSelectDate={onSelectDate}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div css={footCss}>
        <button type="button" css={textBtnCss} disabled={todayDisabled} onClick={onSelectToday}>
          {todayLabel}
        </button>
        {clearable && (
          <button type="button" css={textBtnCss} disabled={selected == null} onClick={onClear}>
            {clearLabel}
          </button>
        )}
      </div>
    </div>
  );
}
