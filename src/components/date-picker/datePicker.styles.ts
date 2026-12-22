import { css } from '@emotion/react';
import { tokens as t, transition } from '../../tokens';
import { popoverCss } from '../../styles';

export const triggerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
`;

export const dialogCss = css`
  ${popoverCss};
  width: min(296px, calc(100vw - 24px));
  @media (max-width: 900px), (max-height: 740px) {
    &&& {
      position: fixed;
      inset: calc(50dvh + var(--replica-sticky-height, 0px) / 2) auto auto 50%;
      translate: -50% -50%;
      width: min(328px, calc(100vw - 24px));
      max-height: calc(100dvh - var(--replica-sticky-height, 0px) - 24px);
      overflow-y: auto;
      overscroll-behavior: contain;
      box-shadow: ${t.shadow.popover}, 0 0 0 100vmax rgba(13, 50, 43, 0.16);
    }
  }
  min-width: 0;
  padding: 12px;
`;

export const headCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  h2 {
    margin: 0;
    font-size: ${t.font.size.md};
    font-weight: ${t.font.weight.semibold};
    color: ${t.color.heading};
  }
`;

export const navBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  @media (pointer: coarse) { width: 44px; height: 44px; }
  padding: 0;
  border: 1px solid transparent;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.pine};
  cursor: pointer;
  &:hover:not(:disabled) { background: ${t.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 1px; }
  &:disabled { color: ${t.color.disabledInk}; cursor: not-allowed; }
`;

export const gridCss = css`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  th {
    padding: 4px 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.xs};
    font-weight: ${t.font.weight.medium};
    text-align: center;
  }
  th[data-weekend='true'] { color: ${t.color.coral}; }
  td { padding: 1px; text-align: center; }
`;

export const dayCss = css`
  cursor: pointer;
  outline: none;
  user-select: none;
  & > span {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    border-radius: ${t.radius.xs};
    color: ${t.color.ink};
    font-size: ${t.font.size.md};
    font-variant-numeric: tabular-nums;
    transition: ${transition(['background-color', 'color'], 'fast')};
  }
  &[data-weekend='true'] > span { color: ${t.color.coral}; }
  &:hover:not([aria-disabled='true']) > span { background: ${t.color.pineSoft}; }
  &[aria-current='date'] > span { box-shadow: inset 0 0 0 1px ${t.color.pine}; }
  &[aria-selected='true'] > span {
    background: ${t.color.pine};
    color: #fff;
    font-weight: ${t.font.weight.semibold};
  }
  &[aria-disabled='true'] { cursor: not-allowed; }
  &[aria-disabled='true'] > span { color: ${t.color.disabledInk}; text-decoration: line-through; }
  &:focus-visible > span { outline: 2px solid ${t.color.pine}; outline-offset: 1px; }
`;

export const footCss = css`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid ${t.color.line};
`;

export const textBtnCss = css`
  padding: 6px 10px;
  border: 0;
  border-radius: ${t.radius.xs};
  background: transparent;
  color: ${t.color.pine};
  font: inherit;
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.semibold};
  cursor: pointer;
  &:hover:not(:disabled) { background: ${t.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${t.color.pine}; outline-offset: 1px; }
  &:disabled { color: ${t.color.disabledInk}; cursor: not-allowed; }
`;
