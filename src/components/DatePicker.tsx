import { css } from '@emotion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { tokens as t, transition } from '../tokens';
import { controlCss, popoverCss } from '../styles';
import { CalendarIcon, ChevronLeft, ChevronRight } from '../icons';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement } from '../utils';
import {
  addDays,
  addMonths,
  compareYmd,
  daysInMonth,
  formatRuDate,
  parseIsoDate,
  RU_MONTHS,
  RU_WEEKDAYS,
  RU_WEEKDAYS_SHORT,
  toIsoDate,
  todayYmd,
  weekdayMon,
  type YMD,
} from '../date';
import { FormField, type FieldBaseProps } from './FormField';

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

const triggerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
`;
const dialogCss = css`
  ${popoverCss};
  width: min(296px, calc(100vw - 24px));
  @media (max-width: 900px), (max-height: 740px) {
    &&& {
      position: fixed;
      inset: calc(50dvh + var(--replica-sticky-height, 0px) / 2) auto auto 50%;
      translate: -50% -50%;
      width: min(328px, calc(100vw - 24px));
      max-height: calc(100dvh - var(--replica-sticky-height, 0px) - 24px);
      overflow-y: auto;
      overscroll-behavior: contain;
      box-shadow: ${t.shadow.popover}, 0 0 0 100vmax rgba(13, 50, 43, 0.16);
    }
  }
  min-width: 0;
  padding: 12px;
`;
const headCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  h2 {
    margin: 0;
    font-size: ${t.font.size.md};
    font-weight: ${t.font.weight.semibold};
    color: ${t.color.heading};
  }
`;
const navBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  @media (pointer: coarse) { width: 44px; height: 44px; }
  padding: 0;
  border: 1px solid transparent;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.pine};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: ${t.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 1px;
  }
  &:disabled {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
const gridCss = css`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  th {
    padding: 4px 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.xs};
    font-weight: ${t.font.weight.medium};
    text-align: center;
  }
  th[data-weekend='true'] {
    color: ${t.color.coral};
  }
  td {
    padding: 1px;
    text-align: center;
  }
`;
const dayCss = css`
  cursor: pointer;
  outline: none;
  user-select: none;

  & > span {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    border-radius: ${t.radius.xs};
    color: ${t.color.ink};
    font-size: ${t.font.size.md};
    font-variant-numeric: tabular-nums;
    transition: ${transition(['background-color', 'color'], 'fast')};
  }
  &[data-weekend='true'] > span {
    color: ${t.color.coral};
  }
  &:hover:not([aria-disabled='true']) > span {
    background: ${t.color.pineSoft};
  }
  &[aria-current='date'] > span {
    box-shadow: inset 0 0 0 1px ${t.color.pine};
  }
  &[aria-selected='true'] > span {
    background: ${t.color.pine};
    color: #fff;
    font-weight: ${t.font.weight.semibold};
  }
  &[aria-disabled='true'] {
    cursor: not-allowed;
  }
  &[aria-disabled='true'] > span {
    color: ${t.color.disabledInk};
    text-decoration: line-through;
  }
  &:focus-visible > span {
    outline: 2px solid ${t.color.pine};
    outline-offset: 1px;
  }
`;
const footCss = css`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid ${t.color.line};
`;
const textBtnCss = css`
  padding: 6px 10px;
  border: 0;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.pine};
  font: inherit;
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: ${t.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 1px;
  }
  &:disabled {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;

/** Свой календарь-попап по ARIA APG «Date Picker Dialog»: ru, неделя с понедельника. */
export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  isDateDisabled,
  placeholder = 'Выберите дату',
  disabled: disabledProp,
  name,
  today: todayIso,
  todayLabel = 'Сегодня',
  clearLabel = 'Очистить',
  clearable = true,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  'aria-label': ariaLabel,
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
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const dialogRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const focusGrid = useRef(false);
  const uid = useId();
  const headingId = `${uid}-heading`;
  const dialogId = `${uid}-dialog`;
  const placement = usePopoverPlacement(triggerRef, open, 380);

  const isDisabled = (v: YMD) =>
    (minY != null && compareYmd(v, minY) < 0) ||
    (maxY != null && compareYmd(v, maxY) > 0) ||
    Boolean(isDateDisabled?.(toIsoDate(v)));

  const clamp = (v: YMD): YMD => {
    if (minY && compareYmd(v, minY) < 0) return minY;
    if (maxY && compareYmd(v, maxY) > 0) return maxY;
    return v;
  };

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
    const cell = gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]');
    cell?.focus();
  });

  const openDialog = () => {
    if (disabled) return;
    setFocused(clamp(selected ?? today));
    focusGrid.current = true;
    setOpen(true);
  };

  const moveFocus = (v: YMD) => {
    setFocused(v);
    focusGrid.current = true;
  };

  const choose = (v: YMD) => {
    if (disabled || isDisabled(v)) return;
    setSelectedIso(toIsoDate(v));
    close();
  };

  const onGridKey = (e: KeyboardEvent<HTMLTableElement>) => {
    let next: YMD | null = null;
    switch (e.key) {
      case 'ArrowRight':
        next = addDays(focused, 1);
        break;
      case 'ArrowLeft':
        next = addDays(focused, -1);
        break;
      case 'ArrowDown':
        next = addDays(focused, 7);
        break;
      case 'ArrowUp':
        next = addDays(focused, -7);
        break;
      case 'Home':
        next = addDays(focused, -weekdayMon(focused));
        break;
      case 'End':
        next = addDays(focused, 6 - weekdayMon(focused));
        break;
      case 'PageUp':
        next = addMonths(focused, e.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(focused, e.shiftKey ? 12 : 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(focused);
        return;
      default:
        return;
    }
    e.preventDefault();
    moveFocus(clamp(next));
  };

  const onDialogKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const nodes = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]'),
      );
      if (!nodes.length) return;
      const firstEl = nodes[0];
      const lastEl = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  };

  // Сетка 6×7, чтобы высота календаря не прыгала между месяцами.
  const first: YMD = { y: focused.y, m: focused.m, d: 1 };
  const lead = weekdayMon(first);
  const dim = daysInMonth(focused.y, focused.m);
  const cells: Array<YMD | null> = [];
  for (let i = 0; i < 42; i++) {
    const d = i - lead + 1;
    cells.push(d >= 1 && d <= dim ? { y: focused.y, m: focused.m, d } : null);
  }
  const rows = Array.from({ length: 6 }, (_, r) => cells.slice(r * 7, r * 7 + 7));

  const prevMonthLast: YMD = addDays(first, -1);
  const nextMonthFirst: YMD = addMonths(first, 1);
  const prevDisabled = minY != null && compareYmd(prevMonthLast, minY) < 0;
  const nextDisabled = maxY != null && compareYmd(nextMonthFirst, maxY) > 0;
  const todayDisabled = isDisabled(today);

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
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !open) {
                e.preventDefault();
                openDialog();
              }
            }}
          >
            <span id={`${field.id}-value`} css={!selected ? { color: t.color.subtle } : undefined}>
              {selected ? formatRuDate(selected) : placeholder}
            </span>
            <CalendarIcon css={{ color: t.color.pine, flex: 'none' }} />
          </button>
          {name && <input type="hidden" name={name} value={selected ? toIsoDate(selected) : ''} />}
          {open && (
            <div
              ref={dialogRef}
              id={dialogId}
              role="dialog"
              aria-modal="false"
              aria-labelledby={headingId}
              data-placement={placement}
              css={dialogCss}
              onKeyDown={onDialogKey}
            >
              <div css={headCss}>
                <button
                  type="button"
                  css={navBtnCss}
                  aria-label="Предыдущий месяц"
                  disabled={prevDisabled}
                  onClick={() => setFocused(clamp(addMonths(focused, -1)))}
                >
                  <ChevronLeft />
                </button>
                <h2 id={headingId} aria-live="polite">
                  {RU_MONTHS[focused.m]} {focused.y}
                </h2>
                <button
                  type="button"
                  css={navBtnCss}
                  aria-label="Следующий месяц"
                  disabled={nextDisabled}
                  onClick={() => setFocused(clamp(addMonths(focused, 1)))}
                >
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
                            onClick={() => {
                              if (dis) return;
                              setFocused(c);
                              choose(c);
                            }}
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
                <button type="button" css={textBtnCss} disabled={todayDisabled} onClick={() => choose(today)}>
                  {todayLabel}
                </button>
                {clearable && (
                  <button
                    type="button"
                    css={textBtnCss}
                    disabled={selected == null}
                    onClick={() => {
                      setSelectedIso(null);
                      close();
                    }}
                  >
                    {clearLabel}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </FormField>
  );
}
