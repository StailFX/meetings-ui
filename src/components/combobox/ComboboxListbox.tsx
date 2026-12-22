import { CheckIcon } from '../../icons';
import { listboxCss, optionCss } from '../../styles';
import { descCss, emptyCss, listResetCss } from './combobox.styles';
import type { ComboboxOption } from './filter';

export interface ComboboxListboxProps<V extends string> {
  listId: string;
  placement: 'bottom' | 'top';
  labelId?: string;
  ariaLabel?: string;
  results: ReadonlyArray<ComboboxOption<V>>;
  selected: V | null;
  active: number;
  emptyText: string;
  optionId: (i: number) => string;
  onHover: (i: number) => void;
  onCommit: (o: ComboboxOption<V>) => void;
}

export function ComboboxListbox<V extends string>({
  listId,
  placement,
  labelId,
  ariaLabel,
  results,
  selected,
  active,
  emptyText,
  optionId,
  onHover,
  onCommit,
}: ComboboxListboxProps<V>) {
  return (
    <div data-placement={placement} css={[listboxCss, { padding: 0 }]}>
      <ul
        role="listbox"
        id={listId}
        aria-labelledby={labelId}
        aria-label={ariaLabel}
        css={listResetCss}
      >
        {results.map((o, i) => (
          <li
            key={o.value}
            id={optionId(i)}
            role="option"
            aria-selected={o.value === selected}
            aria-disabled={o.disabled || undefined}
            data-active={i === active}
            css={optionCss}
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => !o.disabled && active !== i && onHover(i)}
            onClick={() => onCommit(o)}
          >
            <span>
              {o.label}
              {o.description && <span css={descCss}>{o.description}</span>}
            </span>
            {o.value === selected && <CheckIcon />}
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <div role="status" css={emptyCss}>
          {emptyText}
        </div>
      )}
    </div>
  );
}
