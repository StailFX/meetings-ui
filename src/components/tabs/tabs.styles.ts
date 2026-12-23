import { css } from '@emotion/react';
import { tokens as t, transition } from '../../tokens';

export const listCss = css`
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid ${t.color.line};
  scrollbar-width: none;
`;

export const tabCss = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: ${t.color.muted};
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  transition: ${transition('color', 'fast')};

  &::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${t.color.pine};
    transform: scaleX(0);
    transition: ${transition('transform', 'base')};
  }
  &:hover:not(:disabled) { color: ${t.color.ink}; }
  &[aria-selected='true'] { color: ${t.color.pine}; }
  &[aria-selected='true']::after { transform: scaleX(1); }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: -2px; border-radius: ${t.radius.xs}; }
  &:disabled { color: ${t.color.disabledInk}; cursor: not-allowed; }
`;

export const badgeCss = css`
  padding: 1px 7px;
  border-radius: ${t.radius.pill};
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: ${t.font.size.xs};
`;

export const panelCss = css`
  padding-top: 16px;
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
    border-radius: ${t.radius.xs};
  }
`;
