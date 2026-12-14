import { IconButton } from './Button';
import { forwardRef, useState } from 'react';
import { EyeIcon, EyeOffIcon } from '../icons';
import { TextField, type TextFieldProps } from './TextField';

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'endAdornment'> {
  /** Подписи кнопки показа/скрытия пароля. */
  toggleLabels?: { show: string; hide: string };
}

/** Поле пароля с кнопкой «Показать пароль» (aria-pressed). */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { toggleLabels = { show: 'Показать пароль', hide: 'Скрыть пароль' }, autoComplete = 'current-password', disabled, ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...rest}
      ref={ref}
      disabled={disabled}
      autoComplete={autoComplete}
      type={visible ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="off"
      endAdornment={
        <IconButton
          aria-label={visible ? toggleLabels.hide : toggleLabels.show}
          aria-pressed={visible}
          onMouseDown={event => event.preventDefault()}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </IconButton>
      }
    />
  );
});
