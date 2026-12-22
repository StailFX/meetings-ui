import { css, keyframes } from '@emotion/react';
import { tokens as t, motion } from '../../tokens';
import type { ToastTone } from './types';

const slide = keyframes`from { opacity: 0; transform: translateY(8px); }`;

export const regionCss = css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: ${t.z.toast};
  display: flex;
  flex-direction: column;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
`;

export const listCss = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  &:not(:empty) + &:not(:empty) {
    margin-top: 8px;
  }
`;

export const toastCss = css`
  position: relative;
  display: grid;
  grid-template-columns: 4px 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 12px 12px 12px 0;
  overflow: hidden;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius.md};
  background: ${t.color.surface};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  color: ${t.color.ink};
  pointer-events: auto;
  animation: ${slide} ${motion.base} ${motion.easing};
  strong {
    display: block;
    font-size: ${t.font.size.md};
    font-weight: ${t.font.weight.semibold};
  }
  p {
    margin: 2px 0 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.sm};
  }
`;

export const stripe: Record<ToastTone, string> = {
  info: t.color.pine,
  success: t.color.success,
  warning: t.color.amber,
  error: t.color.coral,
};

export const iconBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.muted};
  cursor: pointer;
  &:hover { background: ${t.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; }
`;

export const actionCss = css`
  margin-top: 8px;
  padding: 4px 10px;
  border: 1px solid ${t.color.lineStrong};
  border-radius: ${t.radius.pill};
  background: transparent;
  color: ${t.color.pine};
  font: inherit;
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 2px; }
`;
