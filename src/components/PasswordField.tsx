import { css } from '@emotion/react';
import { forwardRef, useState } from 'react';
import { tokens as t } from '../tokens';
import { EyeIcon, EyeOffIcon } from '../icons';
import { TextField, type TextFieldProps } from './TextField';

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'endAdornment'> {
  /** Подписи кнопки показа/скрытия пароля. */
  toggleLabels?: { show: string; hide: string };
}

const toggleCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.muted};
  cursor: pointer;
  &:hover {
    color: ${t.color.pine};
    background: ${t.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 1px;
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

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
        <button
          type="button"
          css={toggleCss}
          aria-label={visible ? toggleLabels.hide : toggleLabels.show}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
});
