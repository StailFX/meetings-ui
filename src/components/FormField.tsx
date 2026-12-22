import { useId, type MouseEvent, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { joinIds } from '../utils';
import { visuallyHidden } from '../styles';
import { errorCss, hintCss, labelCss, wrapCss } from './formField.styles';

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
      {hint && !error && <p id={hintId} css={hintCss}>{hint}</p>}
      {hint && error && <p id={hintId} css={visuallyHidden}>{hint}</p>}
      {error && <p id={errorId} aria-live="polite" css={errorCss}>{error}</p>}
    </div>
  );
}
