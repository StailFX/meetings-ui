import { chevronCss, controlCss } from '../../styles';
import { ChevronDown } from '../../icons';
import { FormField, type FieldBaseProps } from '../FormField';
import { placeholderCss, triggerCss, triggerSmCss, valueTextCss } from './select.styles';
import { SelectListbox } from './SelectListbox';
import type { SelectOption } from './selectOptions';
import { useSelectState } from './useSelectState';

export type { SelectOption } from './selectOptions';

export interface SelectProps<V extends string = string> extends FieldBaseProps {
  options: ReadonlyArray<SelectOption<V>>;
  /** Controlled-значение; null — ничего не выбрано. */
  value?: V | null;
  defaultValue?: V | null;
  onChange?: (value: V) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Имя для отправки формы (скрытое поле). */
  name?: string;
  size?: 'sm' | 'md';
  'aria-label'?: string;
}

/** Select-only combobox по ARIA APG: стрелки, Home/End, PageUp/PageDown, Enter/Space, Esc, Tab, type-ahead. */
export function Select<V extends string = string>({
  options, value, defaultValue = null, onChange, placeholder = 'Выберите', disabled, name,
  size = 'md', label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel,
}: SelectProps<V>) {
  const s = useSelectState({ options, value, defaultValue, onChange, disabled });

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId, ...field }) => (
        <div ref={s.rootRef} css={{ position: 'relative' }}>
          <div
            {...field}
            ref={s.triggerRef}
            role="combobox"
            tabIndex={s.isDisabled ? -1 : 0}
            aria-controls={s.open ? s.listId : undefined}
            aria-expanded={s.open}
            aria-haspopup="listbox"
            aria-labelledby={label != null ? labelId : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            aria-disabled={s.isDisabled || undefined}
            aria-activedescendant={s.open && s.active >= 0 ? s.optionId(s.active) : undefined}
            css={[controlCss, triggerCss, size === 'sm' && triggerSmCss]}
            onClick={s.onTriggerClick}
            onKeyDown={s.onKeyDown}
            onBlur={s.onBlur}
          >
            <span id={`${field.id}-value`} css={[!s.selectedOption && placeholderCss, valueTextCss]}>
              {s.selectedOption ? s.selectedOption.label : placeholder}
            </span>
            <ChevronDown css={chevronCss} />
          </div>
          {s.open && (
            <SelectListbox
              listId={s.listId} options={options} selected={s.selected} active={s.active}
              placement={s.placement} ariaLabelledBy={label != null ? labelId : undefined}
              ariaLabel={label == null ? ariaLabel : undefined} optionId={s.optionId}
              onActiveChange={s.setActive} onSelect={s.onOptionClick}
            />
          )}
          {name && <input type="hidden" name={name} value={s.selected ?? ''} disabled={s.isDisabled} />}
        </div>
      )}
    </FormField>
  );
}
