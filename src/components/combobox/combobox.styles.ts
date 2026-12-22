import { css } from '@emotion/react';
import { tokens as t } from '../../tokens';

export const emptyCss = css`
  padding: 10px;
  color: ${t.color.muted};
  font-size: ${t.font.size.sm};
`;

export const chevronWrapCss = css`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  pointer-events: none;
`;

export const listResetCss = css`
  list-style: none;
  margin: 0;
  padding: 6px;
`;

export const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
  font-weight: 400;
`;
