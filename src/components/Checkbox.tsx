import { css } from '@emotion/react';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';
import { CheckIcon, MinusIcon } from '../icons';
import { useControllableState, useFieldsetDisabled } from '../utils';

export type CheckedState = boolean | 'mixed';

export interface CheckboxProps {
  label: ReactNode;
  description?: ReactNode;
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Для отправки формы: скрытое поле со значением value, когда отмечено. */
  name?: string;
  value?: string;
  id?: string;
  className?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

const rowCss = css`
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  font-family: ${t.font.sans};
  font-size: ${t.font.size.md};
  color: ${t.color.ink};
  line-height: 1.4;
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
const boxCss = css`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border: 1.5px solid ${t.color.lineInput};
  border-radius: ${t.radius.xs};
  background: ${t.color.surface};
  color: #fff;
  transition: ${transition(['background-color', 'border-color', 'box-shadow'], 'fast')};
  outline: none;

  &[aria-checked='true'],
  &[aria-checked='mixed'] {
    background: ${t.color.pine};
    border-color: ${t.color.pine};
  }
  &:focus-visible {
    box-shadow: 0 0 0 3px ${t.color.focusRing};
    border-color: ${t.color.pine};
  }
  &[aria-invalid='true'] {
    border-color: ${t.color.coral};
  }
  &[aria-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
  }
  svg {
    width: 14px;
    height: 14px;
  }
`;
const descCss = css`
  display: block;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;

/** Чекбокс без нативного input: role="checkbox", Space переключает, поддерживает "mixed". */
export function Checkbox({
  label,
  description,
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  name,
  value = 'on',
  id,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: CheckboxProps) {
  const [state, setState] = useControllableState<CheckedState>(checked, defaultChecked);
  const rootRef = useRef<HTMLSpanElement>(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const auto = useId();
  const boxId = id ?? `rc-${auto}`;
  const labelId = `${boxId}-label`;
  const descId = description ? `${boxId}-desc` : undefined;

  const toggle = () => {
    if (isDisabled) return;
    const next = state !== true;
    setState(next);
    onChange?.(next);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === ' ') e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <span ref={rootRef} css={rowCss} className={className} data-disabled={isDisabled || undefined} onClick={toggle}>
      <span
        id={boxId}
        role="checkbox"
        tabIndex={isDisabled ? -1 : 0}
        aria-checked={state}
        aria-disabled={isDisabled || undefined}
        aria-labelledby={labelId}
        aria-describedby={[descId, describedBy].filter(Boolean).join(' ') || undefined}
        aria-invalid={invalid || undefined}
        css={boxCss}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
      >
        {state === 'mixed' ? <MinusIcon /> : state ? <CheckIcon /> : null}
      </span>
      <span>
        <span id={labelId}>{label}</span>
        {description && (
          <span id={descId} css={descCss}>
            {description}
          </span>
        )}
      </span>
      {name && state === true && <input type="hidden" name={name} value={value} />}
    </span>
  );
}
