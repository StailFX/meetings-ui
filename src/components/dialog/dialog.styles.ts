import { css, keyframes } from '@emotion/react';
import { tokens as t, motion } from '../../tokens';

const fade = keyframes`from { opacity: 0; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px) scale(0.98); }`;

export const backdropCss = css`
  position: fixed;
  inset: 0;
  z-index: ${t.z.dialog};
  display: grid;
  place-items: center;
  padding: 16px;
  background: ${t.color.overlay};
  animation: ${fade} ${motion.base} ${motion.easing};
`;

export const panelCss = css`
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 32px);
  overflow-wrap: anywhere;
  @media (max-height: 480px) { && { overflow-y: auto; display: block; } }
  overflow: hidden;
  border-radius: ${t.radius.xl};
  background: ${t.color.surface};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  color: ${t.color.ink};
  animation: ${rise} ${motion.slow} ${motion.easing};
  &:focus { outline: none; }
`;

export const headCss = css`
  padding: 20px 56px 0 22px;
  h2 {
    margin: 0;
    color: ${t.color.heading};
    font-size: ${t.font.size.lg};
    font-weight: ${t.font.weight.semibold};
    letter-spacing: -0.02em;
  }
  p {
    margin: 6px 0 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.md};
  }
`;

export const bodyCss = css`
  padding: 16px 22px;
  overflow-y: auto;
`;

export const footCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 22px 18px;
  border-top: 1px solid ${t.color.line};
  @media (max-width: 480px) {
    > button { flex: 1 1 100%; min-width: 0; white-space: normal; }
  }
`;

export const closeCss = css`
  position: absolute;
  top: 8px;
  right: 8px;
`;
