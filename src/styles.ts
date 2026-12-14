import { css } from '@emotion/react';
import { tokens as t, transition, motion } from './tokens';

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
  &:hover:not(:disabled):not([aria-disabled='true']) {
    border-color: ${t.color.pine};
  }
  &:focus-visible,
  &[data-focus-within='true'] {
    outline: none;
    border-color: ${t.color.pine};
    box-shadow: 0 0 0 3px ${t.color.focusRing};
  }
  &[aria-invalid='true'] {
    border-color: ${t.color.coral};
  }
  &[aria-invalid='true']:focus-visible {
    box-shadow: 0 0 0 3px rgba(201, 74, 61, 0.28);
  }
  &:disabled,
  &[aria-disabled='true'] {
    background: ${t.color.disabledBg};
    color: ${t.color.disabledInk};
    border-color: ${t.color.line};
    cursor: not-allowed;
  }
`;

export const popoverCss = css`
  position: absolute;
  left: 0;
  z-index: ${t.z.popover};
  box-sizing: border-box;
  min-width: 100%;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: ${t.color.surface};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius.md};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  &[popover] {
    position: fixed;
    min-width: 0;
    color: ${t.color.ink};
    margin: 0;
  }
  animation: replica-pop-in ${motion.fast} ${motion.easing};

  &[data-placement='bottom'] {
    top: calc(100% + 6px);
  }
  &[data-placement='top'] {
    bottom: calc(100% + 6px);
  }

  @keyframes replica-pop-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`;

export const listboxCss = css`
  ${popoverCss};
  width: 100%;
  max-height: min(280px, var(--replica-list-space, 280px));
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const optionCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  white-space: normal;
  > svg { flex: none; }
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; }
  border-radius: ${t.radius.xs};
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
  cursor: pointer;
  user-select: none;

  &[data-active='true'] {
    background: ${t.color.pineSoft};
  }
  &[aria-selected='true'] {
    font-weight: ${t.font.weight.semibold};
    color: ${t.color.pine};
  }
  &[aria-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;

export const chevronCss = css`
  flex: none;
  width: 16px;
  height: 16px;
  color: ${t.color.pine};
  transition: ${transition('transform', 'fast')};
  [aria-expanded='true'] > & {
    transform: rotate(180deg);
  }
`;

export const visuallyHidden = css`
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;
