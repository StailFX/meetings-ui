import { type KeyboardEvent, type RefObject } from 'react';
import { ChevronLeft, ChevronRight } from '../../icons';
import { compareYmd, formatRuDate, RU_MONTHS, RU_WEEKDAYS, RU_WEEKDAYS_SHORT, toIsoDate, type YMD } from '../../date';
import { buildCalendarRows } from './calendarModel';
import { dayCss, dialogCss, footCss, gridCss, headCss, navBtnCss, textBtnCss } from './datePicker.styles';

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
  dialogRef,
  gridRef,
  dialogId,
  headingId,
  placement,
  focused,
  selected,
  today,
  prevDisabled,
  nextDisabled,
  todayDisabled,
  todayLabel,
  clearLabel,
  clearable,
  isDisabled,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectToday,
  onClear,
  onGridKey,
  onDialogKey,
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
      <div css={headCss}>
        <button type="button" css={navBtnCss} aria-label="Предыдущий месяц" disabled={prevDisabled} onClick={onPrevMonth}>
          <ChevronLeft />
        </button>
        <h2 id={headingId} aria-live="polite">
          {RU_MONTHS[focused.m]} {focused.y}
        </h2>
        <button type="button" css={navBtnCss} aria-label="Следующий месяц" disabled={nextDisabled} onClick={onNextMonth}>
          <ChevronRight />
        </button>
      </div>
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
              {row.map((c, i) => {
                if (!c) return <td key={i} role="gridcell" />;
                const isSel = selected != null && compareYmd(c, selected) === 0;
                const isFocus = compareYmd(c, focused) === 0;
                const isToday = compareYmd(c, today) === 0;
                const dis = isDisabled(c);
                return (
                  <td
                    key={i}
                    role="gridcell"
                    css={dayCss}
                    data-date={toIsoDate(c)}
                    data-weekend={i >= 5}
                    tabIndex={isFocus ? 0 : -1}
                    aria-selected={isSel}
                    aria-disabled={dis || undefined}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={`${formatRuDate(c)}, ${RU_WEEKDAYS[i]}`}
                    onClick={() => !dis && onSelectDate(c)}
                  >
                    <span aria-hidden="true">{c.d}</span>
                  </td>
                );
              })}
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
