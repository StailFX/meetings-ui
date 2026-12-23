import { useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useControllableState, useFieldsetDisabled } from '../../utils';
import { addTagBatch } from './tagHelpers';

export interface UseTagInputOptions {
  value?: string[];
  defaultValue: string[];
  onChange?: (tags: string[]) => void;
  disabled?: boolean;
  max?: number;
  validate?: (tag: string) => string | null;
  allowDuplicates: boolean;
}

export function useTagInputState({
  value, defaultValue, onChange, disabled, max, validate, allowDuplicates,
}: UseTagInputOptions) {
  const [tags, setTags] = useControllableState<string[]>(value, defaultValue, onChange);
  const tagsRef = useRef(tags);
  tagsRef.current = tags;
  const [draft, setDraft] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);

  const commitTags = (next: string[]) => {
    tagsRef.current = next;
    setTags(next);
  };

  const add = (raw: string[]) => {
    if (isDisabled) return null;
    const res = addTagBatch(tagsRef.current, raw, { max, allowDuplicates, validate });
    setLocalError(res.error);
    if (res.changed) commitTags(res.next);
    return res.error;
  };
  const removeAt = (i: number) => {
    if (isDisabled) return;
    commitTags(tagsRef.current.filter((_, k) => k !== i));
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isDisabled) return;
    if (e.key === 'Enter' || e.key === ',') {
      if (!draft.trim()) {
        if (e.key === ',') e.preventDefault();
        return;
      }
      e.preventDefault();
      if (!add([draft])) setDraft('');
    } else if (e.key === 'Backspace' && draft === '' && tagsRef.current.length > 0) {
      e.preventDefault();
      commitTags(tagsRef.current.slice(0, -1));
    }
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (!/[,;\n]/.test(text)) return;
    e.preventDefault();
    add(text.split(/[,;\n]/));
  };
  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const v = e.target.value;
    if (v.includes(',')) {
      const parts = v.split(',');
      const rest = parts.pop() ?? '';
      add(parts);
      setDraft(rest);
    } else setDraft(v);
  };
  const onBlur = () => {
    setFocused(false);
    if (draft.trim() && !add([draft])) setDraft('');
  };

  return {
    tags, draft, localError, focused, rootRef, inputRef, isDisabled,
    removeAt, onKeyDown, onPaste, onInputChange, onBlur,
    onFocus: () => setFocused(true),
    focusInput: () => { if (!isDisabled) inputRef.current?.focus(); },
  };
}
