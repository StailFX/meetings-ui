import type { ReactNode } from 'react';
import { visuallyHidden } from '../../styles';
import { Spinner } from '../Spinner';
import { iconSlotCss } from './button.styles';
import type { ButtonSize } from './buttonVariants.styles';

function hasNode(node: ReactNode): boolean {
  return node != null && node !== false && node !== true && node !== '';
}

export interface ButtonContentProps {
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  children?: ReactNode;
  loading: boolean;
  loadingLabel: string;
  size: ButtonSize;
}

export function ButtonContent({ iconLeft, iconRight, children, loading, loadingLabel, size }: ButtonContentProps) {
  return (
    <>
      {hasNode(iconLeft) && <span css={iconSlotCss}>{iconLeft}</span>}
      {hasNode(children) && <span>{children}</span>}
      {hasNode(iconRight) && <span css={iconSlotCss}>{iconRight}</span>}
      {loading && <span data-progress=""><Spinner size={size === 'sm' ? 14 : 16} /></span>}
      {loading && <span css={visuallyHidden}>{loadingLabel}</span>}
    </>
  );
}
