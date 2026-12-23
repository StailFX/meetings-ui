import { compareYmd, formatRuDate, RU_WEEKDAYS, toIsoDate, type YMD } from '../../date';
import { dayCss } from './calendarGrid.styles';

export interface CalendarDayCellProps {
  date: YMD | null;
  weekdayIndex: number;
  focused: YMD;
  selected: YMD | null;
  today: YMD;
  isDisabled: (v: YMD) => boolean;
  onSelectDate: (v: YMD) => void;
}

export function CalendarDayCell({
  date, weekdayIndex, focused, selected, today, isDisabled, onSelectDate,
}: CalendarDayCellProps) {
  if (!date) return <td role="gridcell" />;
  const isSel = selected != null && compareYmd(date, selected) === 0;
  const isFocus = compareYmd(date, focused) === 0;
  const isToday = compareYmd(date, today) === 0;
  const dis = isDisabled(date);
  return (
    <td
      role="gridcell"
      css={dayCss}
      data-date={toIsoDate(date)}
      data-weekend={weekdayIndex >= 5}
      tabIndex={isFocus ? 0 : -1}
      aria-selected={isSel}
      aria-disabled={dis || undefined}
      aria-current={isToday ? 'date' : undefined}
      aria-label={`${formatRuDate(date)}, ${RU_WEEKDAYS[weekdayIndex]}`}
      onClick={() => !dis && onSelectDate(date)}
    >
      <span aria-hidden="true">{date.d}</span>
    </td>
  );
}
