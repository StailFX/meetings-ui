import { listboxCss, optionCss } from '../../styles';
import { CheckIcon } from '../../icons';
import { descCss } from './select.styles';
import type { SelectOption } from './selectOptions';

export interface SelectListboxProps<V extends string> {
  listId: string;
  options: ReadonlyArray<SelectOption<V>>;
  selected: V | null;
  active: number;
  placement: 'bottom' | 'top';
  ariaLabelledBy?: string;
  ariaLabel?: string;
  optionId: (i: number) => string;
  onActiveChange: (i: number) => void;
  onSelect: (i: number) => void;
}

export function SelectListbox<V extends string>({
  listId, options, selected, active, placement, ariaLabelledBy, ariaLabel, optionId, onActiveChange, onSelect,
}: SelectListboxProps<V>) {
  return (
    <ul
      role="listbox"
      id={listId}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      tabIndex={-1}
      data-placement={placement}
      css={listboxCss}
    >
      {options.map((o, i) => (
        <li
          key={o.value}
          id={optionId(i)}
          role="option"
          aria-selected={o.value === selected}
          aria-disabled={o.disabled || undefined}
          data-active={i === active}
          css={optionCss}
          onMouseDown={(e) => e.preventDefault()}
          onMouseMove={() => !o.disabled && active !== i && onActiveChange(i)}
          onClick={() => onSelect(i)}
        >
          <span>
            {o.label}
            {o.description && <span css={descCss}>{o.description}</span>}
          </span>
          {o.value === selected && <CheckIcon />}
        </li>
      ))}
    </ul>
  );
}
