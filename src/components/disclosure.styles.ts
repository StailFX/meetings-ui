import { css } from '@emotion/react';
import { tokens as t, motion, transition } from '../tokens';

export const rootCss = css`
  font-family: ${t.font.sans};
  &[data-variant='card'] {
    border: 1px solid ${t.color.line};
    border-radius: ${t.radius.md};
    background: ${t.color.surface};
  }
`;

export const buttonCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 12px 14px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: ${t.color.ink};
  font: inherit;
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
  text-align: left;
  cursor: pointer;
  &:hover:not(:disabled) { color: ${t.color.pine}; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
  &:disabled { color: ${t.color.disabledInk}; cursor: not-allowed; }
  svg {
    flex: none;
    color: ${t.color.muted};
    transition: ${transition('transform', 'base')};
  }
  &[aria-expanded='true'] svg { transform: rotate(180deg); }
`;

/* Раскрытие через grid-template-rows 0fr → 1fr; visibility убирает скрытый контент из фокуса и a11y-дерева. */
export const panelCss = css`
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows ${motion.base} ${motion.easing},
    visibility 0s linear ${motion.base};
  &[data-open='true'] {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows ${motion.base} ${motion.easing},
      visibility 0s linear 0s;
  }
  & > div {
    min-height: 0;
    overflow: hidden;
  }
`;

export const innerCss = css`
  padding: 0 14px 14px;
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
`;
