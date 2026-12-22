import { css } from '@emotion/react';
import { tokens as t, transition } from '../tokens';

/** Внешний вид поля ввода: text/email/password, textarea, триггеры Select/DatePicker. */
export const controlCss = css`
  appearance: none;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
  &[type='search']::-webkit-search-cancel-button,
  &[type='search']::-webkit-search-decoration { appearance: none; }
  &::-ms-reveal { display: none; }
  @media (forced-colors: none) {
    &:-webkit-autofill {
      -webkit-text-fill-color: ${t.color.ink};
      -webkit-box-shadow: 0 0 0 1000px ${t.color.surface} inset;
    }
  }
  box-sizing: border-box;
  width: 100%;
  min-height: ${t.control.heightMd};
  padding: 9px 12px;
  border: 1px solid ${t.color.lineInput};
  border-radius: ${t.radius.sm};
  background: ${t.color.surface};
  color: ${t.color.ink};
  font: inherit;
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  @media (max-width: 900px), (pointer: coarse) {
    &:is(input, textarea) { font-size: 16px; }
  }
  line-height: 1.45;
  text-align: left;
  transition: ${transition(['border-color', 'box-shadow', 'background-color'], 'fast')};

  &::placeholder {
    color: ${t.color.subtle};
  }
  &:hover:not(:disabled):not([aria-disabled='true']):not([data-disabled='true']) {
    border-color: ${t.color.pine};
  }
  &:focus-visible,
  &[data-focus-within='true'] {
    outline: none;
    border-color: ${t.color.pine};
    box-shadow: 0 0 0 3px ${t.color.focusRing};
  }
  &[aria-invalid='true'],
  &[data-invalid='true'] {
    border-color: ${t.color.coral};
  }
  &[aria-invalid='true']:focus-visible,
  &[data-invalid='true'][data-focus-within='true'] {
    box-shadow: 0 0 0 3px rgba(201, 74, 61, 0.28);
  }
  &:disabled,
  &[aria-disabled='true'],
  &[data-disabled='true'] {
    background: ${t.color.disabledBg};
    color: ${t.color.disabledInk};
    border-color: ${t.color.line};
    cursor: not-allowed;
  }
`;
