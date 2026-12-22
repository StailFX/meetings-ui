import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { CheckIcon, MinusIcon } from '../icons';
import { useControllableState, useFieldsetDisabled } from '../utils';
import { boxCss, descCss, rowCss } from './checkbox.styles';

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
      {name && state === true && <input type="hidden" name={name} value={value} disabled={isDisabled} />}
    </span>
  );
}
