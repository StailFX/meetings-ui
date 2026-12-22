import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { controlCss } from '../../styles';
import { CloseIcon } from '../../icons';
import { useControllableState, useFieldsetDisabled } from '../../utils';
import { FormField, type FieldBaseProps } from '../FormField';
import { addTagBatch } from './tagHelpers';
import { boxCss, inputCss, removeCss, tagCss, tagListCss } from './tagInput.styles';

export interface TagInputProps extends FieldBaseProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Максимум тегов. */
  max?: number;
  /** Проверка тега: вернуть строку-ошибку или null. */
  validate?: (tag: string) => string | null;
  /** Разрешить дубликаты (без учёта регистра). По умолчанию false. */
  allowDuplicates?: boolean;
  /** Подпись кнопки удаления для скринридера. */
  removeLabel?: (tag: string) => string;
  name?: string;
}

/** Ввод списка (участники): Enter или запятая добавляют, Backspace в пустом поле удаляет последний. */
export function TagInput({
  value, defaultValue = [], onChange, placeholder = 'Введите и нажмите Enter', disabled,
  max, validate, allowDuplicates = false, removeLabel = (tag) => `Удалить ${tag}`, name,
  label, hint, error, required, hideLabel, id, className,
}: TagInputProps) {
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

  return (
    <FormField label={label} hint={hint} error={error ?? localError ?? undefined} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId: _l, ...field }) => (
        <div
          ref={rootRef}
          css={[controlCss, boxCss]}
          data-focus-within={focused}
          data-disabled={isDisabled || undefined}
          data-invalid={field['aria-invalid'] || undefined}
          onClick={() => !isDisabled && inputRef.current?.focus()}
        >
          {tags.length > 0 && (
            <ul aria-label="Добавлено" css={tagListCss}>
              {tags.map((tag, i) => (
                <li key={`${tag}-${i}`} css={tagCss}>
                  <span>{tag}</span>
                  <button
                    type="button"
                    css={removeCss}
                    aria-label={removeLabel(tag)}
                    disabled={isDisabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAt(i);
                    }}
                  >
                    <CloseIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            {...field}
            ref={inputRef}
            type="text"
            css={inputCss}
            value={draft}
            disabled={isDisabled}
            placeholder={tags.length ? '' : placeholder}
            enterKeyHint="enter"
            onChange={(e) => {
              setLocalError(null);
              const v = e.target.value;
              if (v.includes(',')) {
                const parts = v.split(',');
                const rest = parts.pop() ?? '';
                add(parts);
                setDraft(rest);
              } else setDraft(v);
            }}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              if (draft.trim() && !add([draft])) setDraft('');
            }}
          />
          {name && tags.map((tag, i) => <input key={i} type="hidden" name={name} value={tag} disabled={isDisabled} />)}
        </div>
      )}
    </FormField>
  );
}
