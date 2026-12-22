import { useId, useRef, type ReactNode } from 'react';
import { useControllableState, useFieldsetDisabled } from '../utils';
import { descCss, rowCss, trackCss, trackSmCss } from './switch.styles';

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
        css={[trackCss, size === 'sm' && trackSmCss]}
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
      {name && <input type="hidden" name={name} value={on ? 'on' : 'off'} disabled={isDisabled} />}
    </span>
  );
}
