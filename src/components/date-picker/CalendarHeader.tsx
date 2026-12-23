import { ChevronLeft, ChevronRight } from '../../icons';
import { RU_MONTHS, type YMD } from '../../date';
import { headCss, navBtnCss } from './datePicker.styles';

export interface CalendarHeaderProps {
  headingId: string;
  focused: YMD;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function CalendarHeader({
  headingId, focused, prevDisabled, nextDisabled, onPrevMonth, onNextMonth,
}: CalendarHeaderProps) {
  return (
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
  );
}
