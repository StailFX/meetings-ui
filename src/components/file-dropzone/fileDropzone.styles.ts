import { css } from '@emotion/react';
import { tokens as t, transition } from '../../tokens';

export const zoneCss = css`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 24px 16px;
  border: 1.5px dashed ${t.color.lineInput};
  border-radius: ${t.radius.lg};
  background: ${t.color.surfaceSoft};
  font-family: ${t.font.sans};
  text-align: center;
  cursor: pointer;
  transition: ${transition(['border-color', 'background-color'], 'fast')};

  &:hover:not([data-disabled='true']) { border-color: ${t.color.pine}; }
  &[data-dragging='true'] { border-color: ${t.color.pine}; background: ${t.color.pineSoft}; }
  &[data-invalid='true'] { border-color: ${t.color.coral}; }
  &[data-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;

export const titleCss = css`
  margin: 0;
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
`;

export const smallCss = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;

export const errorTextCss = css`
  ${smallCss};
  color: ${t.color.coral};
  font-weight: ${t.font.weight.medium};
`;

export const mobileBtnCss = css`
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; }
`;
