import { css } from '@emotion/react';
import { tokens as t } from '../../tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

export const variants: Record<ButtonVariant, ReturnType<typeof css>> = {
  primary: css`
    background: ${t.color.pine};
    color: #fff;
    border-color: ${t.color.pine};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.pineHover};
      border-color: ${t.color.pineHover};
    }
    &:active:not(:disabled):not([aria-disabled='true']) { background: ${t.color.pineDeep}; }
  `,
  secondary: css`
    background: ${t.color.surface};
    color: ${t.color.pine};
    border-color: ${t.color.lineStrong};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      border-color: ${t.color.pine};
      background: ${t.color.surfaceSoft};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${t.color.pine};
    border-color: transparent;
    &:hover:not(:disabled):not([aria-disabled='true']) { background: ${t.color.pineSoft}; }
  `,
  danger: css`
    background: ${t.color.coral};
    color: #fff;
    border-color: ${t.color.coral};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${t.color.coralHover};
      border-color: ${t.color.coralHover};
    }
  `,
};

export const sizes: Record<ButtonSize, ReturnType<typeof css>> = {
  sm: css`
    min-height: ${t.control.heightSm};
    padding: 6px 12px;
    font-size: ${t.font.size.sm};
  `,
  md: css`
    min-height: ${t.control.heightMd};
    padding: 9px 16px;
    font-size: ${t.font.size.md};
  `,
};
