import { css } from '@emotion/react';
import { transition } from '../tokens';

export const chevronCss = css`
  flex: none;
  width: 16px;
  height: 16px;
  color: currentColor;
  transition: ${transition('transform', 'fast')};
  [aria-expanded='true'] > & {
    transform: rotate(180deg);
  }
`;

export const visuallyHidden = css`
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;
