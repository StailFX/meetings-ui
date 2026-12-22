import { css } from '@emotion/react';
import { tokens as t, motion, transition } from '../../tokens';

export const boxCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: ${t.control.heightMd};
  padding: 5px 8px;
  cursor: text;
`;

export const tagCss = css`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  max-width: 100%;
  padding: 3px 4px 3px 10px;
  border-radius: ${t.radius.pill};
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.medium};
  line-height: 1.3;
  animation: replica-tag-in ${motion.fast} ${motion.easing};
  @keyframes replica-tag-in {
    from {
      opacity: 0;
      transform: scale(0.92);
    }
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const removeCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  @media (pointer: coarse) { width: 36px; height: 36px; }
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: ${transition('background-color', 'fast')};
  &:hover:not(:disabled) { background: rgba(16, 63, 54, 0.12); }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 0; }
  svg { width: 12px; height: 12px; }
`;

export const inputCss = css`
  flex: 1 0 120px;
  min-width: 80px;
  padding: 4px 2px;
  border: 0;
  outline: none;
  background: transparent;
  color: ${t.color.ink};
  font: inherit;
  font-size: ${t.font.size.md};
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; font-size: 16px; }
  &::placeholder { color: ${t.color.subtle}; }
`;

export const tagListCss = css`
  display: contents;
  list-style: none;
  margin: 0;
  padding: 0;
`;
