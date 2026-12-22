import { css, keyframes } from '@emotion/react';
import { tokens as t, transition } from '../tokens';

const indeterminate = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(150%); }
`;

export const rootCss = css`
  display: grid;
  min-width: 0;
  gap: 10px;
  font-family: ${t.font.sans};
`;

export const headCss = css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  color: ${t.color.ink};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.medium};
  span[aria-hidden] {
    margin-inline-start: auto;
    color: ${t.color.pine};
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
`;

export const trackCss = css`
  position: relative;
  overflow: hidden;
  border-radius: ${t.radius.pill};
  background: ${t.color.track};
  box-shadow: inset 0 0 0 1px rgb(16 63 54 / 7%);
  &[aria-valuenow]::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent calc(100% - 2px), rgb(255 255 255 / 68%) 0)
      0 0 / 25% 100%;
    pointer-events: none;
  }
`;

export const fillCss = css`
  height: 100%;
  border-radius: inherit;
  transform-origin: left center;
  transition: ${transition(['transform', 'background-color'], 'slow')};
  background-image: linear-gradient(90deg, transparent, rgb(255 255 255 / 13%));
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;

export const indeterminateFillCss = css`
  ${fillCss};
  width: 40%;
  background-color: ${t.color.pine};
  animation: ${indeterminate} 1.2s ease-in-out infinite alternate;
`;
