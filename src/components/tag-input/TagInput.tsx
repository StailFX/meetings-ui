import { controlCss } from '../../styles';
import { CloseIcon } from '../../icons';
import { FormField, type FieldBaseProps } from '../FormField';
import { boxCss, inputCss, removeCss, tagCss, tagListCss } from './tagInput.styles';
import { useTagInputState } from './useTagInputState';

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
  const s = useTagInputState({ value, defaultValue, onChange, disabled, max, validate, allowDuplicates });

  return (
    <FormField label={label} hint={hint} error={error ?? s.localError ?? undefined} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId: _l, ...field }) => (
        <div
          ref={s.rootRef}
          css={[controlCss, boxCss]}
          data-focus-within={s.focused}
          data-disabled={s.isDisabled || undefined}
          data-invalid={field['aria-invalid'] || undefined}
          onClick={s.focusInput}
        >
          {s.tags.length > 0 && (
            <ul aria-label="Добавлено" css={tagListCss}>
              {s.tags.map((tag, i) => (
                <li key={`${tag}-${i}`} css={tagCss}>
                  <span>{tag}</span>
                  <button
                    type="button"
                    css={removeCss}
                    aria-label={removeLabel(tag)}
                    disabled={s.isDisabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      s.removeAt(i);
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
            ref={s.inputRef}
            type="text"
            css={inputCss}
            value={s.draft}
            disabled={s.isDisabled}
            placeholder={s.tags.length ? '' : placeholder}
            enterKeyHint="enter"
            onChange={s.onInputChange}
            onKeyDown={s.onKeyDown}
            onPaste={s.onPaste}
            onFocus={s.onFocus}
            onBlur={s.onBlur}
          />
          {name && s.tags.map((tag, i) => <input key={`${tag}-${i}`} type="hidden" name={name} value={tag} disabled={s.isDisabled} />)}
        </div>
      )}
    </FormField>
  );
}
