import { css } from '@emotion/react';
import { forwardRef, useRef, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { CloseIcon } from '../icons';
import { IconButton } from './Button';
import { controlCss } from '../styles';
import { useMergedRefs } from '../utils';
import { FormField, type FieldBaseProps } from './FormField';

/** Разрешены только текстовые типы: date/checkbox/radio кит запрещает. */
export type TextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

export interface TextFieldProps
  extends FieldBaseProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'id' | 'className' | 'required'> {
  type?: TextFieldType;
  /** Удобный колбэк со строкой; onChange тоже вызывается. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** Элемент внутри поля справа (кнопка, иконка). */
  endAdornment?: ReactNode;
  startAdornment?: ReactNode;
}

const wrapCss = css`
  position: relative;
  display: flex;
  align-items: center;
`;
const adornCss = css`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  color: ${t.color.muted};
`;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, required, hideLabel, id, className, type = 'text', onValueChange, onChange, endAdornment, startAdornment, ...rest },
  ref,
) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId: _l, ...field }) => (
        <div css={wrapCss}>
          {startAdornment && <span css={[adornCss, { left: 12 }]}>{startAdornment}</span>}
          <input
            {...rest}
            {...field}
            ref={ref}
            type={type}
            required={required}
            css={[controlCss, startAdornment && { paddingLeft: 36 }, endAdornment && { paddingRight: 54 }]}
            onChange={(e) => {
              onChange?.(e);
              onValueChange?.(e.target.value, e);
            }}
          />
          {endAdornment && <span css={[adornCss, { right: 6 }]}>{endAdornment}</span>}
        </div>
      )}
    </FormField>
  );
});

export interface SearchFieldProps extends Omit<TextFieldProps, 'type' | 'defaultValue' | 'value' | 'onValueChange' | 'onChange' | 'endAdornment'> {
  value: string;
  onValueChange: (value: string) => void;
  clearLabel?: string;
}

/** Поиск с единым действием очистки и возвратом фокуса к строке. */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { value, onValueChange, clearLabel = 'Очистить поиск', ...props },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(ref, input);
  return (
    <TextField
      {...props}
      type="search"
      ref={mergedRef}
      value={value}
      onValueChange={onValueChange}
      endAdornment={
        value && !props.disabled && !props.readOnly ? (
          <IconButton
            aria-label={clearLabel}
            onClick={() => {
              onValueChange('');
              input.current?.focus();
            }}
          >
            <CloseIcon />
          </IconButton>
        ) : null
      }
    />
  );
});
