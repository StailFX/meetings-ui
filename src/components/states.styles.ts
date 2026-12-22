import { css } from '@emotion/react';
import { tokens as t } from '../tokens';

export const stateCss = css`
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 32px 20px;
  border: 1px dashed ${t.color.lineStrong};
  border-radius: ${t.radius.lg};
  background: ${t.color.surfaceSoft};
  font-family: ${t.font.sans};
  text-align: center;
  h3 {
    margin: 0;
    color: ${t.color.heading};
    font-size: ${t.font.size.base};
    font-weight: ${t.font.weight.semibold};
  }
  p {
    max-width: 46ch;
    margin: 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.md};
    line-height: 1.5;
  }
`;

export const errorStateCss = css`
  ${stateCss};
  border-color: rgba(201, 74, 61, 0.35);
  background: ${t.color.coralSoft};
`;

export const iconCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 4px;
  border-radius: 50%;
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: 20px;
`;

export const errorIconCss = css`
  ${iconCss};
  background: #f6d9d5;
  color: ${t.color.coral};
`;

export const detailsCss = css`
  font-size: ${t.font.size.xs};
  font-family: ui-monospace, Menlo, monospace;
`;

export const actionsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
`;
