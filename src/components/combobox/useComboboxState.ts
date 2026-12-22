import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useControllableState, useOutsideClick } from '../../utils';
import type { ComboboxOption } from './filter';

export interface UseComboboxStateParams<V extends string> {
  options: ReadonlyArray<ComboboxOption<V>>;
  value?: V | null;
  defaultValue: V | null;
  onChange?: (value: V) => void;
  filter: (option: ComboboxOption<V>, query: string) => boolean;
  maxResults: number;
  disabled: boolean;
  listId: string;
  rootRef: RefObject<HTMLDivElement>;
}

export function useComboboxState<V extends string>({
  options, value, defaultValue, onChange, filter, maxResults, disabled, listId, rootRef,
}: UseComboboxStateParams<V>) {
  const [selected, setSelected] = useControllableState<V | null>(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const selectedOption = options.find((o) => o.value === selected);
  const [query, setQuery] = useState(selectedOption?.label ?? '');
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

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
  useOutsideClick([rootRef], () => {
    close();
    reset();
  }, open);

  const move = (i: number) => {
    setActive(i);
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: 'nearest' }));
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
  const onInputChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setDirty(true);
    setOpen(true);
    setActive(-1);
  };

  return { selected, query, dirty, open, active, results, optionId, setActive, openList, move, commit, close, reset, onInputChange };
}
