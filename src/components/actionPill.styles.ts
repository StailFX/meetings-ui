import { css } from '@emotion/react';
import { tokens as t, transition } from '../tokens';

export type ActionPillTone = 'pine' | 'neutral' | 'lime';

export const pillCss = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid transparent;
  border-radius: ${t.radius.pill};
  font-family: ${t.font.sans};
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: ${transition(['background-color', 'border-color', 'color'], 'fast')};

  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${t.color.disabledBg};
    color: ${t.color.disabledInk};
    border-color: ${t.color.line};
    cursor: not-allowed;
  }
`;

export const tones: Record<ActionPillTone, ReturnType<typeof css>> = {
  pine: css`
    background: ${t.color.pineSoft};
    color: ${t.color.pine};
    border-color: rgba(16, 63, 54, 0.14);
    &:hover:not(:disabled) {
      background: #d9e6dc;
      border-color: ${t.color.pine};
    }
  `,
  neutral: css`
    background: ${t.color.surface};
    color: ${t.color.ink};
    border-color: ${t.color.lineStrong};
    &:hover:not(:disabled) {
      border-color: ${t.color.pine};
      color: ${t.color.pine};
    }
  `,
  lime: css`
    background: ${t.color.lime};
    color: ${t.color.pineDeep};
    &:hover:not(:disabled) {
      background: #c9ef86;
    }
  `,
};
