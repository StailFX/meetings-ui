import { css } from '@emotion/react';
import { tokens as t, motion } from '../tokens';

export const popoverCss = css`
  position: absolute;
  left: 0;
  z-index: ${t.z.popover};
  box-sizing: border-box;
  min-width: 100%;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: ${t.color.surface};
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius.md};
  box-shadow: ${t.shadow.popover};
  font-family: ${t.font.sans};
  &[popover] {
    position: fixed;
    min-width: 0;
    color: ${t.color.ink};
    margin: 0;
  }
  animation: replica-pop-in ${motion.fast} ${motion.easing};

  &[data-placement='bottom'] {
    top: calc(100% + 6px);
  }
  &[data-placement='top'] {
    bottom: calc(100% + 6px);
  }

  @keyframes replica-pop-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`;

export const listboxCss = css`
  ${popoverCss};
  width: 100%;
  max-height: min(280px, var(--replica-list-space, 280px));
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const optionCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  white-space: normal;
  > svg { flex: none; }
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; }
  border-radius: ${t.radius.xs};
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
  cursor: pointer;
  user-select: none;

  &[data-active='true'] {
    background: ${t.color.pineSoft};
  }
  &[aria-selected='true'] {
    font-weight: ${t.font.weight.semibold};
    color: ${t.color.pine};
  }
  &[aria-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
