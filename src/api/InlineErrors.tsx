import { css } from '@emotion/react';
import { tokens as t } from '../tokens';
import { Button } from '../components/Button';
import { ApiError, toApiError } from './errors';

const inlineCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 8px 12px;
  border-radius: ${t.radius.sm};
  background: ${t.color.coralSoft};
  color: ${t.color.coral};
  font-family: ${t.font.sans};
  font-size: ${t.font.size.sm};
  font-weight: ${t.font.weight.medium};
`;

export interface InlineErrorProps {
  error?: unknown;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/** Компактная ошибка рядом с действием: только userMessage, aborted не показывается. */
export function InlineError({ error, onRetry, retryLabel = 'Повторить', className }: InlineErrorProps) {
  if (!error) return null;
  const e = toApiError(error);
  if (e.kind === 'aborted') return null;
  return (
    <div role="alert" css={inlineCss} className={className}>
      <span>{e.userMessage}</span>
      {onRetry && e.retryable && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

/** Текст ошибки поля из ApiError (422 fields) или словаря fields. */
export function getFieldError(source: unknown, name: string): string | undefined {
  if (!source) return undefined;
  if (source instanceof ApiError) return source.fields?.[name];
  if (typeof source === 'object') {
    const v = (source as Record<string, unknown>)[name];
    return typeof v === 'string' ? v : undefined;
  }
  return undefined;
}

export interface FieldErrorProps {
  name: string;
  /** ApiError или словарь fields. */
  error?: unknown;
  id?: string;
  className?: string;
}

/** Ошибка конкретного поля из 422-ответа. Для полей кита проще передать getFieldError() в prop error. */
export function FieldError({ name, error, id, className }: FieldErrorProps) {
  const text = getFieldError(error, name);
  if (!text) return null;
  return (
    <p
      id={id}
      aria-live="polite"
      className={className}
      data-field={name}
      css={{ margin: 0, color: t.color.coral, fontSize: t.font.size.xs, fontWeight: t.font.weight.medium, fontFamily: t.font.sans }}
    >
      {text}
    </p>
  );
}
