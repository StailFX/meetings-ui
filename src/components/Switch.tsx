import { css } from '@emotion/react';
import { useId, useRef, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';
import { useControllableState, useFieldsetDisabled } from '../utils';

export interface SwitchProps {
  label: ReactNode;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
  size?: 'sm' | 'md';
}

const rowCss = css`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  color: ${t.color.ink};
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
const trackCss = css`
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: ${t.radius.pill};
  background: ${t.color.lineInput};
  cursor: inherit;
  transition: ${transition('background-color', 'base')};

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(10, 43, 37, 0.25);
    transition: ${transition('transform', 'base')};
  }
  &[aria-checked='true'] {
    background: ${t.color.pine};
  }
  &[aria-checked='true']::after {
    transform: translateX(16px);
  }
  &:focus-visible {
    outline: 2px solid ${t.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${t.color.disabledBg};
  }
  &:disabled::after {
    box-shadow: none;
    background: ${t.color.surfaceSoft};
  }
  &:disabled[aria-checked='true'] {
    background: #a9bcb5;
  }
`;
const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;

/** Переключатель: button role="switch", aria-checked, Space/Enter. */
export function Switch({
  label,
  description,
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  name,
  id,
  className,
  size = 'md',
}: SwitchProps) {
  const [on, setOn] = useControllableState<boolean>(checked, defaultChecked, onChange);
  const rootRef = useRef<HTMLSpanElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const auto = useId();
  const switchId = id ?? `rs-${auto}`;
  const labelId = `${switchId}-label`;
  const descId = description ? `${switchId}-desc` : undefined;
  const small = size === 'sm'
    ? css`
        width: 32px;
        height: 20px;
        &::after {
          width: 14px;
          height: 14px;
        }
        &[aria-checked='true']::after {
          transform: translateX(12px);
        }
      `
    : null;
  return (
    <span ref={rootRef} css={rowCss} className={className} data-disabled={isDisabled || undefined}>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={labelId}
        aria-describedby={descId}
        disabled={isDisabled}
        css={[trackCss, small]}
        onClick={() => !isDisabled && setOn(!on)}
      />
      <span onClick={() => !isDisabled && setOn(!on)}>
        <span id={labelId}>{label}</span>
        {description && (
          <span id={descId} css={descCss}>
            {description}
          </span>
        )}
      </span>
      {name && <input type="hidden" name={name} value={on ? 'on' : 'off'} />}
    </span>
  );
}
