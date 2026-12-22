import { css } from '@emotion/react';
import { forwardRef, useCallback, useRef, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { controlCss } from '../styles';
import { useIsoLayoutEffect, useMergedRefs } from '../utils';
import { FormField, type FieldBaseProps } from './FormField';

export interface TextAreaProps
  extends FieldBaseProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className' | 'required'> {
  /** Автоматически подстраивать высоту под текст. По умолчанию true. */
  autosize?: boolean;
  minRows?: number;
  maxRows?: number;
  onValueChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
}

const areaCss = css`
  display: block;
  resize: none;
  overflow-y: auto;
`;

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, hint, error, required, hideLabel, id, className, autosize = true, minRows = 3, maxRows = 14, onValueChange, onChange, value, ...rest },
  ref,
) {
  const inner = useRef<HTMLTextAreaElement | null>(null);
  const mergedRef = useMergedRefs(ref, inner);

  const resize = useCallback(() => {
    const el = inner.current;
    if (!el || !autosize || typeof window === 'undefined') return;
    const cs = window.getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 20;
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const min = line * minRows + pad + border;
    const max = line * maxRows + pad + border;
    el.style.height = 'auto';
    const next = Math.min(Math.max(el.scrollHeight + border, min), max);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight + border > max ? 'auto' : 'hidden';
  }, [autosize, minRows, maxRows]);

  useIsoLayoutEffect(() => {
    resize();
  }, [value, resize]);

  return (
    <FormField label={label} hint={hint} error={error} required={required} hideLabel={hideLabel} id={id} className={className}>
      {({ labelId: _l, ...field }) => (
        <textarea
          rows={minRows}
          {...rest}
          {...field}
          value={value}
          ref={mergedRef}
          required={required}
          css={[controlCss, areaCss]}
          onChange={(e) => {
            onChange?.(e);
            onValueChange?.(e.target.value, e);
            resize();
          }}
        />
      )}
    </FormField>
  );
});
