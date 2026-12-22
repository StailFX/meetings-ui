import { css } from '@emotion/react';
import { tokens as t } from '../tokens';

export const wrapCss = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow-wrap: anywhere;
  gap: 6px;
  min-width: 0;
  font-family: ${t.font.sans};
`;

export const labelCss = css`
  color: ${t.color.ink};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.3;
  cursor: default;
`;

export const hintCss = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
  line-height: 1.4;
`;

export const errorCss = css`
  margin: 0;
  color: ${t.color.coral};
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.medium};
  line-height: 1.4;
`;
