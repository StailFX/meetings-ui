import { css } from '@emotion/react';
import { tokens as t } from '../../tokens';

export const triggerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  &[aria-disabled='true'] {
    cursor: not-allowed;
  }
`;

export const triggerSmCss = css`
  min-height: ${t.control.heightSm};
  padding: 5px 10px;
`;

export const placeholderCss = css`
  color: ${t.color.subtle};
`;

export const valueTextCss = css`
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: normal;
`;

export const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
  font-weight: 400;
`;
