import { forwardRef, useRef } from 'react';
import { CloseIcon } from '../../icons';
import { useMergedRefs } from '../../utils';
import { IconButton } from '../Button';
import { TextField, type TextFieldProps } from './TextField';

export interface SearchFieldProps
  extends Omit<TextFieldProps, 'type' | 'defaultValue' | 'value' | 'onValueChange' | 'onChange' | 'endAdornment'> {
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
