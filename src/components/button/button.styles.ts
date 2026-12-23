import { css } from '@emotion/react';
import { tokens as t, transition } from '../../tokens';

export const surfaceCss = css`
  appearance: none;
  box-sizing: border-box;
  background: transparent;
  border: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  &:disabled, &[aria-disabled='true'] { cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
  @media (forced-colors: active) { &:focus-visible { outline-color: Highlight; } }
`;

export const iconCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: ${t.radius.sm};
  color: ${t.color.muted};
  @media (max-width: 900px), (pointer: coarse) { width: 44px; height: 44px; }
  &:hover:not(:disabled) { background: ${t.color.pineSoft}; color: ${t.color.pine}; }
  &:disabled { opacity: 0.55; }
`;

export const baseCss = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: ${t.radius.sm};
  font-family: ${t.font.sans};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  @media (prefers-reduced-motion: no-preference) {
    transition: ${transition(['background-color', 'border-color', 'color', 'box-shadow'], 'hover')},
      ${transition('transform', 'press')};
    &:active:not(:disabled):not([aria-disabled='true']) { transform: translateY(1px); }
  }
  &[aria-busy='true'] > :not([data-progress]) { opacity: 0; }
  [data-progress] { position: absolute; inset: 0; display: grid; place-items: center; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
  &:disabled, &[aria-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
    cursor: not-allowed;
    box-shadow: none;
  }
  &[aria-busy='true'] { cursor: progress; }
`;

export const iconSlotCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
`;
