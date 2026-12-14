import { css } from '@emotion/react';
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { tokens as t, transition } from '../tokens';
import { controlCss } from '../styles';
import { CloseIcon } from '../icons';
import { useControllableState, useFieldsetDisabled } from '../utils';
import { FormField, type FieldBaseProps } from './FormField';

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

const boxCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: ${t.control.heightMd};
  padding: 5px 8px;
  cursor: text;
`;
const tagCss = css`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  max-width: 100%;
  padding: 3px 4px 3px 10px;
  border-radius: ${t.radius.pill};
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.medium};
  line-height: 1.3;
  animation: replica-tag-in ${'160ms'} cubic-bezier(0.2, 0, 0, 1);
  @keyframes replica-tag-in {
    from {
      opacity: 0;
      transform: scale(0.92);
    }
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
const removeCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  @media (pointer: coarse) { width: 36px; height: 36px; }
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: ${transition('background-color', 'fast')};
  &:hover:not(:disabled) {
    background: rgba(16, 63, 54, 0.12);
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 0;
  }
  svg {
    width: 12px;
    height: 12px;
  }
`;
const inputCss = css`
  flex: 1 0 120px;
  min-width: 80px;
  padding: 4px 2px;
  border: 0;
  outline: none;
  background: transparent;
  color: ${t.color.ink};
  font: inherit;
  font-size: ${t.font.size.md};
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; font-size: 16px; }
  &::placeholder {
    color: ${t.color.subtle};
  }
`;

/** Ввод списка (участники): Enter или запятая добавляют, Backspace в пустом поле удаляет последний. */
export function TagInput({
  value,
  defaultValue = [],
  onChange,
  placeholder = 'Введите и нажмите Enter',
  disabled,
  max,
  validate,
  allowDuplicates = false,
  removeLabel = (tag) => `Удалить ${tag}`,
  name,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
}: TagInputProps) {
  const [tags, setTags] = useControllableState<string[]>(value, defaultValue, onChange);
  const [draft, setDraft] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);

  const add = (raw: string[]) => {
    if (isDisabled) return null;
    let next = [...tags];
    let err: string | null = null;
    for (const r of raw) {
      const tag = r.trim();
      if (!tag) continue;
      if (max != null && next.length >= max) {
        err = `Не больше ${max}`;
        break;
      }
      if (!allowDuplicates && next.some((x) => x.toLowerCase() === tag.toLowerCase())) continue;
      const v = validate?.(tag) ?? null;
      if (v) {
        err = v;
        continue;
      }
      next = [...next, tag];
    }
    setLocalError(err);
    if (next.length !== tags.length) setTags(next);
    return err;
  };
  const removeAt = (i: number) => {
    if (isDisabled) return;
    setTags(tags.filter((_, k) => k !== i));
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
      const err = add([draft]);
      if (!err) setDraft('');
    } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
      e.preventDefault();
      setTags(tags.slice(0, -1));
    }
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (!/[,;\n]/.test(text)) return;
    e.preventDefault();
    add(text.split(/[,;\n]/));
  };

  const shownError = error ?? localError ?? undefined;

  return (
    <FormField label={label} hint={hint} error={shownError} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId: _l, ...field }) => (
        <div
          ref={rootRef}
          css={[controlCss, boxCss]}
          data-focus-within={focused}
          aria-disabled={isDisabled || undefined}
          aria-invalid={field['aria-invalid']}
          onClick={() => !isDisabled && inputRef.current?.focus()}
        >
          {tags.length > 0 && (
            <ul aria-label="Добавлено" css={{ display: 'contents', listStyle: 'none', margin: 0, padding: 0 }}>
              {tags.map((tag, i) => (
                <li key={`${tag}-${i}`} css={tagCss}>
                  <span>{tag}</span>
                  <button
                    type="button"
                    css={removeCss}
                    aria-label={removeLabel(tag)}
                    disabled={isDisabled}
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
          {name && tags.map((tag, i) => <input key={i} type="hidden" name={name} value={tag} />)}
        </div>
      )}
    </FormField>
  );
}
