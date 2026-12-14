import { css } from '@emotion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { chevronCss, controlCss, listboxCss, optionCss } from '../styles';
import { ChevronDown, CheckIcon } from '../icons';
import { isPrintableKey, useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement, useTypeahead } from '../utils';
import { FormField, type FieldBaseProps } from './FormField';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  /** Вторая строка в списке. */
  description?: ReactNode;
  disabled?: boolean;
}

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

const triggerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  &[aria-disabled='true'] {
    cursor: not-allowed;
  }
`;
const placeholderCss = css`
  color: ${t.color.subtle};
`;
const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
  font-weight: 400;
`;

/** Select-only combobox по ARIA APG: стрелки, Home/End, PageUp/PageDown, Enter/Space, Esc, Tab, type-ahead. */
export function Select<V extends string = string>({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = 'Выберите',
  disabled,
  name,
  size = 'md',
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  'aria-label': ariaLabel,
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

  const scrollTo = (i: number) => {
    if (i < 0) return;
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: 'nearest' }));
  };
  const move = (i: number) => {
    setActive(i);
    scrollTo(i);
  };
  const enabledIndex = (from: number, dir: 1 | -1): number => {
    for (let i = from; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) return i;
    return -1;
  };
  const first = () => enabledIndex(0, 1);
  const last = () => enabledIndex(options.length - 1, -1);

  const openList = (at?: number) => {
    if (isDisabled) return;
    setOpen(true);
    const i = at ?? (selectedIndex >= 0 ? selectedIndex : first());
    move(i);
  };
  const commit = (i: number) => {
    const o = options[i];
    if (isDisabled || !o || o.disabled) return;
    setSelected(o.value);
  };
  const close = () => setOpen(false);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    const k = e.key;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) {
        e.preventDefault();
        if (k === 'ArrowUp' && selectedIndex < 0) openList(last());
        else openList();
      } else if (k === 'Home') {
        e.preventDefault();
        openList(first());
      } else if (k === 'End') {
        e.preventDefault();
        openList(last());
      } else if (isPrintableKey(e)) {
        e.preventDefault();
        const i = typeahead(e.key, selectedIndex);
        openList(i >= 0 ? i : undefined);
      }
      return;
    }
    switch (k) {
      case 'ArrowDown': {
        e.preventDefault();
        if (e.altKey) return;
        const n = enabledIndex(active + 1, 1);
        if (n >= 0) move(n);
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        if (e.altKey) {
          commit(active);
          close();
          return;
        }
        const n = enabledIndex(active - 1, -1);
        if (n >= 0) move(n);
        break;
      }
      case 'Home':
        e.preventDefault();
        move(first());
        break;
      case 'End':
        e.preventDefault();
        move(last());
        break;
      case 'PageDown': {
        e.preventDefault();
        const n = enabledIndex(Math.min(active + 10, options.length - 1), -1);
        if (n >= 0) move(n);
        break;
      }
      case 'PageUp': {
        e.preventDefault();
        const n = enabledIndex(Math.max(active - 10, 0), 1);
        if (n >= 0) move(n);
        break;
      }
      case 'Enter':
      case ' ':
        e.preventDefault();
        commit(active);
        close();
        break;
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'Tab':
        close();
        break;
      default:
        if (isPrintableKey(e)) {
          e.preventDefault();
          const i = typeahead(e.key, active);
          if (i >= 0) move(i);
        }
    }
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
            aria-controls={listId}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-labelledby={label != null ? labelId : undefined}
            aria-label={label == null ? ariaLabel : undefined}
            aria-disabled={isDisabled || undefined}
            aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
            css={[controlCss, triggerCss, size === 'sm' && { minHeight: t.control.heightSm, padding: '5px 10px' }]}
            onClick={() => (open ? close() : openList())}
            onKeyDown={onKeyDown}
            onBlur={(e) => {
              if (!rootRef.current?.contains(e.relatedTarget as Node | null)) close();
            }}
          >
            <span id={`${field.id}-value`} css={[!selectedOption && placeholderCss, { minWidth: 0, overflowWrap: 'anywhere', whiteSpace: 'normal' }]}>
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
          {name && <input type="hidden" name={name} value={selected ?? ''} />}
        </div>
      )}
    </FormField>
  );
}
