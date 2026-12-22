import { useEffect, useId, useRef, useState } from 'react';
import { chevronCss, controlCss, listboxCss, optionCss } from '../../styles';
import { ChevronDown, CheckIcon } from '../../icons';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement, useTypeahead } from '../../utils';
import { FormField, type FieldBaseProps } from '../FormField';
import { descCss, placeholderCss, triggerCss, triggerSmCss, valueTextCss } from './select.styles';
import { findEnabledOptionIndex, handleSelectKeyDown, type SelectOption } from './selectNavigation';

export type { SelectOption } from './selectNavigation';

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
  const [selected, setSelected] = useControllableState<V | null>(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (isDisabled) setOpen(false);
  }, [isDisabled]);
  const [active, setActive] = useState(-1);
  const listId = `${useId()}-listbox`;
  const placement = usePopoverPlacement(triggerRef, open, 290);
  const typeahead = useTypeahead(options as SelectOption<V>[], (o) => o.label, (o) => Boolean(o.disabled));
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const optionId = (i: number) => `${listId}-opt-${i}`;

  useOutsideClick([rootRef], () => setOpen(false), open);

  const move = (i: number) => {
    setActive(i);
    if (i >= 0) requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: 'nearest' }));
  };
  const openList = (at?: number) => {
    if (isDisabled) return;
    setOpen(true);
    const fallback = selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : findEnabledOptionIndex(options, 0, 1);
    move(at ?? fallback);
  };
  const commit = (i: number) => {
    const o = options[i];
    if (isDisabled || !o || o.disabled) return;
    setSelected(o.value);
  };
  const close = () => {
    typeahead.reset();
    setOpen(false);
  };

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId, ...field }) => (
        <div ref={rootRef} css={{ position: 'relative' }}>
          <div
            {...field}
            ref={triggerRef}
            role="combobox"
            tabIndex={isDisabled ? -1 : 0}
            aria-controls={open ? listId : undefined}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-labelledby={label != null ? labelId : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            aria-disabled={isDisabled || undefined}
            aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
            css={[controlCss, triggerCss, size === 'sm' && triggerSmCss]}
            onClick={() => (open ? close() : openList())}
            onKeyDown={(e) => handleSelectKeyDown(e, { isDisabled, open, active, selectedIndex, options, openList, move, commit, close, typeahead })}
            onBlur={(e) => {
              if (!rootRef.current?.contains(e.relatedTarget as Node | null)) close();
            }}
          >
            <span id={`${field.id}-value`} css={[!selectedOption && placeholderCss, valueTextCss]}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown css={chevronCss} />
          </div>
          {open && (
            <ul role="listbox" id={listId} aria-labelledby={label != null ? labelId : undefined} aria-label={label == null ? ariaLabel : undefined} tabIndex={-1} data-placement={placement} css={listboxCss}>
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={optionId(i)}
                  role="option"
                  aria-selected={o.value === selected}
                  aria-disabled={o.disabled || undefined}
                  data-active={i === active}
                  css={optionCss}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => !o.disabled && active !== i && setActive(i)}
                  onClick={() => {
                    if (o.disabled) return;
                    commit(i);
                    close();
                    triggerRef.current?.focus();
                  }}
                >
                  <span>
                    {o.label}
                    {o.description && <span css={descCss}>{o.description}</span>}
                  </span>
                  {o.value === selected && <CheckIcon />}
                </li>
              ))}
            </ul>
          )}
          {name && <input type="hidden" name={name} value={selected ?? ''} disabled={isDisabled} />}
        </div>
      )}
    </FormField>
  );
}
