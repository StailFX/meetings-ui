import { css } from '@emotion/react';
import { useId, type ReactNode, type MouseEvent } from 'react';
import { tokens as t } from '../tokens';
import { joinIds } from '../utils';
import { visuallyHidden } from '../styles';

export interface FieldControlProps {
  id: string;
  labelId: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  'aria-required'?: true;
}

export interface FormFieldProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** Скрыть подпись визуально (останется для скринридеров). */
  hideLabel?: boolean;
  /** id контрола; по умолчанию генерируется. */
  id?: string;
  className?: string;
  /** Render-prop: получает id/aria-атрибуты, которые надо повесить на контрол. */
  children: (field: FieldControlProps) => ReactNode;
}

const wrapCss = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow-wrap: anywhere;
  gap: 6px;
  min-width: 0;
  font-family: ${t.font.sans};
`;
const labelCss = css`
  color: ${t.color.ink};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.semibold};
  line-height: 1.3;
  cursor: default;
`;
const hintCss = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
  line-height: 1.4;
`;
const errorCss = css`
  margin: 0;
  color: ${t.color.coral};
  font-size: ${t.font.size.xs};
  font-weight: ${t.font.weight.medium};
  line-height: 1.4;
`;

/** Связывает label/hint/error с контролом через id, aria-describedby и aria-invalid. */
export function FormField({ label, hint, error, required, hideLabel, id, className, children }: FormFieldProps) {
  const auto = useId();
  const controlId = id ?? `rf-${auto}`;
  const labelId = `${controlId}-label`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const onLabelClick = (e: MouseEvent<HTMLLabelElement>) => {
    const el = document.getElementById(controlId);
    if (el && !['INPUT', 'TEXTAREA', 'BUTTON'].includes(el.tagName)) {
      e.preventDefault();
      el.focus();
    }
  };

  return (
    <div css={wrapCss} className={className}>
      {label != null && (
        <label id={labelId} htmlFor={controlId} css={[labelCss, hideLabel && visuallyHidden]} onClick={onLabelClick}>
          {label}
          {required && (
            <span aria-hidden="true" css={{ color: t.color.coral, marginLeft: 3 }}>
              *
            </span>
          )}
        </label>
      )}
      {children({
        id: controlId,
        labelId,
        'aria-describedby': joinIds(errorId, hintId),
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {hint && !error && (
        <p id={hintId} css={hintCss}>
          {hint}
        </p>
      )}
      {hint && error && (
        <p id={hintId} css={visuallyHidden}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} aria-live="polite" css={errorCss}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Общие props полей, которые оборачиваются в FormField. */
export interface FieldBaseProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  hideLabel?: boolean;
  id?: string;
  className?: string;
}
