import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useControllableState, useFieldsetDisabled, useOutsideClick, usePopoverPlacement, useTypeahead } from '../../utils';
import { handleSelectKeyDown } from './selectNavigation';
import { findEnabledOptionIndex, type SelectOption } from './selectOptions';

export interface UseSelectOptions<V extends string> {
  options: ReadonlyArray<SelectOption<V>>;
  value?: V | null;
  defaultValue: V | null;
  onChange?: (value: V) => void;
  disabled?: boolean;
}

export function useSelectState<V extends string>({
  options, value, defaultValue, onChange, disabled,
}: UseSelectOptions<V>) {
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

  return {
    selected, selectedOption, rootRef, triggerRef, isDisabled, open, active, setActive, listId, placement, optionId,
    onTriggerClick: () => (open ? close() : openList()),
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) =>
      handleSelectKeyDown(e, { isDisabled, open, active, selectedIndex, options, openList, move, commit, close, typeahead }),
    onBlur: (e: FocusEvent<HTMLDivElement>) => {
      if (!rootRef.current?.contains(e.relatedTarget as Node | null)) close();
    },
    onOptionClick: (i: number) => {
      if (options[i]?.disabled) return;
      commit(i);
      close();
      triggerRef.current?.focus();
    },
  };
}
