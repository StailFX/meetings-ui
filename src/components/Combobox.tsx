import { css } from '@emotion/react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { chevronCss, controlCss, listboxCss, optionCss } from '../styles';
import { ChevronDown, CheckIcon } from '../icons';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement } from '../utils';
import { FormField, type FieldBaseProps } from './FormField';

export interface ComboboxOption<V extends string = string> {
  value: V;
  label: string;
  description?: ReactNode;
  /** Дополнительные слова для поиска. */
  keywords?: string[];
  disabled?: boolean;
}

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

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[_/]+/g, ' ');

export function defaultComboboxFilter<V extends string>(o: ComboboxOption<V>, q: string): boolean {
  const query = norm(q.trim());
  if (!query) return true;
  const hay = norm([o.label, o.value, ...(o.keywords ?? [])].join(' '));
  return query.split(/\s+/).every((part) => hay.includes(part));
}

const emptyCss = css`
  padding: 10px;
  color: ${t.color.muted};
  font-size: ${t.font.size.sm};
`;

/** Редактируемый combobox со списком (APG «list autocomplete»): поиск по вводу, выбор только из списка. */
export function Combobox<V extends string = string>({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = 'Начните вводить',
  disabled: disabledProp,
  name,
  emptyText = 'Ничего не найдено',
  filter = defaultComboboxFilter,
  maxResults = 100,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  'aria-label': ariaLabel,
}: ComboboxProps<V>) {
  const [selected, setSelected] = useControllableState<V | null>(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const selectedOption = options.find((o) => o.value === selected);
  const [query, setQuery] = useState(selectedOption?.label ?? '');
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const listId = `${useId()}-listbox`;
  const placement = usePopoverPlacement(inputRef, open, 290);

  const prevValueRef = useRef(value);
  useEffect(() => {
    if (value !== undefined && value !== prevValueRef.current) {
      prevValueRef.current = value;
      setDirty(false);
      setQuery(selectedOption?.label ?? '');
      return;
    }
    prevValueRef.current = value;
    if (!dirty) setQuery(selectedOption?.label ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, selectedOption?.label]);

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setActive(-1);
      setDirty(false);
      setQuery(selectedOption?.label ?? '');
    }
  }, [disabled, open, selectedOption?.label]);

  const results = useMemo(
    () => (dirty ? options.filter((o) => filter(o, query)) : options).slice(0, maxResults),
    [options, filter, query, dirty, maxResults],
  );
  const optionId = (i: number) => `${listId}-opt-${i}`;

  const reset = () => {
    setDirty(false);
    setQuery(selectedOption?.label ?? '');
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  useOutsideClick(
    [rootRef],
    () => {
      close();
      reset();
    },
    open,
  );

  const move = (i: number) => {
    setActive(i);
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: 'nearest' }));
  };
  const step = (from: number, dir: 1 | -1) => {
    const n = results.length;
    if (!n) return -1;
    for (let k = 1; k <= n; k++) {
      const i = (((from + dir * k) % n) + n) % n;
      if (!results[i].disabled) return i;
    }
    return -1;
  };
  const openList = (fallback?: number) => {
    if (disabled) return;
    setOpen(true);
    const idx = results.findIndex((o) => o.value === selected && !o.disabled);
    const target = idx >= 0 ? idx : fallback;
    if (target != null && target >= 0) move(target);
  };
  const commit = (o: ComboboxOption<V> | undefined) => {
    if (disabled || !o || o.disabled) return;
    setSelected(o.value);
    setDirty(false);
    setQuery(o.label);
    close();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) {
          openList(e.altKey ? undefined : step(-1, 1));
          return;
        }
        move(step(active, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) {
          openList(step(results.length, -1));
          return;
        }
        move(step(active < 0 ? results.length : active, -1));
        break;
      case 'Enter':
        if (open) {
          e.preventDefault();
          const targetIndex = active >= 0 ? active : dirty ? step(-1, 1) : -1;
          if (targetIndex >= 0) commit(results[targetIndex]);
        }
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          close();
        }
        reset();
        break;
      case 'Tab':
        if (open && active >= 0 && dirty) commit(results[active]);
        else {
          close();
          reset();
        }
        break;
      default:
        break;
    }
  };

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
            aria-expanded={open}
            aria-controls={listId}
            aria-label={label == null ? ariaLabel : undefined}
            aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
            disabled={disabled}
            placeholder={placeholder}
            value={query}
            css={[controlCss, { paddingRight: 36 }]}
            onChange={(e) => {
              setQuery(e.target.value);
              setDirty(true);
              setOpen(true);
              setActive(-1);
            }}
            onClick={() => !open && openList()}
            onKeyDown={onKeyDown}
            onBlur={(e) => {
              if (rootRef.current?.contains(e.relatedTarget as Node | null)) return;
              close();
              reset();
            }}
          />
          <span
            aria-hidden="true"
            css={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', display: 'inline-flex', pointerEvents: 'none' }}
          >
            <ChevronDown css={[chevronCss, open && { transform: 'rotate(180deg)' }]} />
          </span>
          {open && (
            <div data-placement={placement} css={[listboxCss, { padding: 0 }]}>
              <ul
                role="listbox"
                id={listId}
                aria-labelledby={label != null ? labelId : undefined}
                aria-label={label == null ? ariaLabel : undefined}
                css={{ listStyle: 'none', margin: 0, padding: 6 }}
              >
                {results.map((o, i) => (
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
                    onClick={() => commit(o)}
                  >
                    <span>
                      {o.label}
                      {o.description && (
                        <span css={{ display: 'block', color: t.color.muted, fontSize: t.font.size.xs, fontWeight: 400 }}>{o.description}</span>
                      )}
                    </span>
                    {o.value === selected && <CheckIcon />}
                  </li>
                ))}
              </ul>
              {results.length === 0 && (
                <div role="status" css={emptyCss}>
                  {emptyText}
                </div>
              )}
            </div>
          )}
          {name && <input type="hidden" name={name} value={selected ?? ''} />}
        </div>
      )}
    </FormField>
  );
}
