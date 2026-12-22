import { useId, useRef } from 'react';
import { chevronCss, controlCss } from '../../styles';
import { ChevronDown } from '../../icons';
import { useFieldsetDisabled, usePopoverPlacement } from '../../utils';
import { FormField, type FieldBaseProps } from '../FormField';
import { chevronWrapCss } from './combobox.styles';
import { ComboboxListbox } from './ComboboxListbox';
import { defaultComboboxFilter, handleComboboxKeyDown, type ComboboxOption } from './filter';
import { useComboboxState } from './useComboboxState';

export type { ComboboxOption } from './filter';
export { defaultComboboxFilter } from './filter';

export interface ComboboxProps<V extends string = string> extends FieldBaseProps {
  options: ReadonlyArray<ComboboxOption<V>>;
  value?: V | null;
  defaultValue?: V | null;
  onChange?: (value: V) => void;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  /** Текст, когда фильтр ничего не нашёл. */
  emptyText?: string;
  /** Своя функция фильтрации. */
  filter?: (option: ComboboxOption<V>, query: string) => boolean;
  /** Сколько вариантов показывать максимум. По умолчанию 100. */
  maxResults?: number;
  'aria-label'?: string;
}

/** Редактируемый combobox со списком (APG «list autocomplete»): поиск по вводу, выбор только из списка. */
export function Combobox<V extends string = string>({
  options, value, defaultValue = null, onChange, placeholder = 'Начните вводить',
  disabled: disabledProp, name, emptyText = 'Ничего не найдено', filter = defaultComboboxFilter,
  maxResults = 100, label, hint, error, required, hideLabel, id, className, 'aria-label': ariaLabel,
}: ComboboxProps<V>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const listId = `${useId()}-listbox`;
  const state = useComboboxState({
    options, value, defaultValue, onChange, filter, maxResults, disabled, listId, rootRef,
  });
  const placement = usePopoverPlacement(inputRef, state.open, 290);

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId, ...field }) => (
        <div ref={rootRef} css={{ position: 'relative' }}>
          <input
            {...field}
            ref={inputRef}
            type="text"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            aria-autocomplete="list"
            aria-expanded={state.open}
            aria-controls={state.open ? listId : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            aria-activedescendant={state.open && state.active >= 0 ? state.optionId(state.active) : undefined}
            disabled={disabled}
            placeholder={placeholder}
            value={state.query}
            css={[controlCss, { paddingRight: 36 }]}
            onChange={(e) => state.onInputChange(e.target.value)}
            onClick={() => !state.open && state.openList()}
            onKeyDown={(e) => handleComboboxKeyDown(e, state)}
            onBlur={(e) => {
              if (rootRef.current?.contains(e.relatedTarget as Node | null)) return;
              state.close();
              state.reset();
            }}
          />
          <span aria-hidden="true" css={chevronWrapCss}>
            <ChevronDown css={[chevronCss, state.open && { transform: 'rotate(180deg)' }]} />
          </span>
          {state.open && (
            <ComboboxListbox
              listId={listId}
              placement={placement}
              labelId={label != null ? labelId : undefined}
              ariaLabel={label == null ? ariaLabel : undefined}
              results={state.results}
              selected={state.selected}
              active={state.active}
              emptyText={emptyText}
              optionId={state.optionId}
              onHover={state.setActive}
              onCommit={state.commit}
            />
          )}
          {name && <input type="hidden" name={name} value={state.selected ?? ''} disabled={disabled} />}
        </div>
      )}
    </FormField>
  );
}
