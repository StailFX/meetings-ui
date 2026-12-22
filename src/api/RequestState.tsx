import { type ReactNode } from 'react';
import { visuallyHidden } from '../styles';
import { ErrorState } from '../components/States';
import { Skeleton } from '../components/Skeleton';
import { toApiError } from './errors';
import type { RequestStatus } from './useRequest';

export interface RequestStateProps {
  status: RequestStatus;
  error?: unknown;
  onRetry?: () => void;
  /** Что показать при загрузке; по умолчанию три строки Skeleton. */
  skeleton?: ReactNode;
  /** Что показать в состоянии idle; по умолчанию ничего. */
  idleFallback?: ReactNode;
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
  idleFallback,
  minHeight,
  isEmpty,
  empty,
  errorTitle = 'Не удалось загрузить',
  children,
  className,
}: RequestStateProps) {
  let content: ReactNode;
  if (status === 'idle') {
    content = idleFallback ?? null;
  } else if (status === 'loading') {
    content = (
      <div aria-busy="true" aria-live="polite">
        <span css={visuallyHidden}>Загрузка…</span>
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
