import { css } from '@emotion/react';
import { tokens as t, transition } from '../../tokens';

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
