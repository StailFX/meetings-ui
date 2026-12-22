import { css } from '@emotion/react';
import { tokens as t, transition } from '../tokens';

export const rowCss = css`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  color: ${t.color.ink};
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;

export const trackCss = css`
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.pill};
  background: ${t.color.lineInput};
  cursor: inherit;
  transition: ${transition('background-color', 'base')};

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(10, 43, 37, 0.25);
    transition: ${transition('transform', 'base')};
  }
  &[aria-checked='true'] { background: ${t.color.pine}; }
  &[aria-checked='true']::after { transform: translateX(16px); }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
  &:disabled { background: ${t.color.disabledBg}; }
  &:disabled::after { box-shadow: none; background: ${t.color.surfaceSoft}; }
  &:disabled[aria-checked='true'] { background: #a9bcb5; }
`;

export const trackSmCss = css`
  width: 32px;
  height: 20px;
  &::after {
    width: 14px;
    height: 14px;
  }
  &[aria-checked='true']::after {
    transform: translateX(12px);
  }
`;

export const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;
