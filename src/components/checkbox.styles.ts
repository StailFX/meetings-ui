import { css } from '@emotion/react';
import { tokens as t, transition } from '../tokens';

export const rowCss = css`
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  color: ${t.color.ink};
  line-height: 1.4;
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;

export const boxCss = css`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border: 1.5px solid ${t.color.lineInput};
  border-radius: ${t.radius.xs};
  background: ${t.color.surface};
  color: #fff;
  transition: ${transition(['background-color', 'border-color', 'box-shadow'], 'fast')};
  outline: none;

  &[aria-checked='true'],
  &[aria-checked='mixed'] {
    background: ${t.color.pine};
    border-color: ${t.color.pine};
  }
  &:focus-visible {
    box-shadow: 0 0 0 3px ${t.color.focusRing};
    border-color: ${t.color.pine};
  }
  &[aria-invalid='true'] { border-color: ${t.color.coral}; }
  &[aria-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
  }
  svg { width: 14px; height: 14px; }
`;

export const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;
