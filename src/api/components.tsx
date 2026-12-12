import { css } from '@emotion/react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { Button } from '../components/Button';
import { ErrorState } from '../components/States';
import { Skeleton } from '../components/Skeleton';
import { ApiError, toApiError } from './errors';
import type { RequestStatus } from './hooks';

export interface ErrorBoundaryFallbackProps {
  error: Error;
  reset: () => void;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Свой fallback: узел или функция ({ error, reset }). */
  fallback?: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
  /** Сообщить об ошибке (логирование без пользовательских данных). */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** При изменении любого значения граница сбрасывается. */
  resetKeys?: readonly unknown[];
  /** Ссылка «На главную» в fallback по умолчанию; null — без неё. */
  homeHref?: string | null;
  title?: ReactNode;
  minHeight?: number | string;
}

interface BoundaryState {
  error: Error | null;
  key: number;
}

/** Граница ошибок рендера: «Раздел не отобразился» + «Повторить» (ремоунт) + «На главную». */
export class ErrorBoundary extends Component<ErrorBoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null, key: 0 };

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(prev: ErrorBoundaryProps) {
    if (!this.state.error) return;
    const a = prev.resetKeys ?? [];
    const b = this.props.resetKeys ?? [];
    if (a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]))) this.reset();
  }

  reset = () => {
    this.setState((s) => ({ error: null, key: s.key + 1 }));
  };

  render() {
    const { error, key } = this.state;
    const { fallback, homeHref = '/', title = 'Раздел не отобразился', minHeight, children } = this.props;
    if (!error) return <ErrorBoundaryKey key={key}>{children}</ErrorBoundaryKey>;
    if (typeof fallback === 'function') return fallback({ error, reset: this.reset });
    if (fallback !== undefined) return fallback;
    return (
      <ErrorState
        title={title}
        description="Что-то пошло не так. Попробуйте ещё раз."
        onRetry={this.reset}
        minHeight={minHeight}
        secondaryAction={
          homeHref ? (
            <Button as="a" href={homeHref} variant="ghost" size="sm">
              На главную
            </Button>
          ) : null
        }
      />
    );
  }
}

function ErrorBoundaryKey({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export interface RequestStateProps {
  status: RequestStatus;
  error?: unknown;
  onRetry?: () => void;
  /** Что показать при загрузке; по умолчанию три строки Skeleton. */
  skeleton?: ReactNode;
  /** Резерв высоты блока во всех состояниях (без CLS). */
  minHeight?: number | string;
  /** Данные пустые — показать empty вместо children. */
  isEmpty?: boolean;
  empty?: ReactNode;
  /** Заголовок ошибки. */
  errorTitle?: ReactNode;
  children?: ReactNode | (() => ReactNode);
  className?: string;
}

/** Единый вид загрузки/ошибки/пустого состояния с зарезервированной высотой. */
export function RequestState({
  status,
  error,
  onRetry,
  skeleton,
  minHeight,
  isEmpty,
  empty,
  errorTitle = 'Не удалось загрузить',
  children,
  className,
}: RequestStateProps) {
  let content: ReactNode;
  if (status === 'loading' || status === 'idle') {
    content = (
      <div aria-busy="true" aria-live="polite">
        <span css={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Загрузка…</span>
        {skeleton ?? <Skeleton height={16} lines={3} gap={10} />}
      </div>
    );
  } else if (status === 'error') {
    const e = toApiError(error);
    content = <ErrorState title={errorTitle} description={e.userMessage} onRetry={onRetry} minHeight={minHeight} />;
  } else if (isEmpty && empty) {
    content = empty;
  } else {
    content = typeof children === 'function' ? children() : children;
  }
  return (
    <div className={className} data-request-status={status} style={{ minHeight }}>
      {content}
    </div>
  );
}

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
      className={className}
      data-field={name}
      css={{ margin: 0, color: t.color.coral, fontSize: t.font.size.xs, fontWeight: t.font.weight.medium, fontFamily: t.font.sans }}
    >
      {text}
    </p>
  );
}
