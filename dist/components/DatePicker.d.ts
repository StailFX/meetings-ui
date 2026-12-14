import { type FieldBaseProps } from './FormField';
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
export declare function DatePicker({ value, defaultValue, onChange, min, max, isDateDisabled, placeholder, disabled: disabledProp, name, today: todayIso, todayLabel, clearLabel, clearable, label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel, }: DatePickerProps): import("@emotion/react/jsx-runtime").JSX.Element;
