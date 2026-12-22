import { type ReactNode } from 'react';
import { Button } from './Button';
import { actionsCss, detailsCss, errorIconCss, errorStateCss, iconCss, stateCss } from './states.styles';

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Кнопка или ссылка действия. */
  action?: ReactNode;
  /** Мин. высота блока, чтобы не прыгала вёрстка. */
  minHeight?: number | string;
  className?: string;
}

export function EmptyState({ title, description, icon, action, minHeight, className }: EmptyStateProps) {
  return (
    <section css={stateCss} className={className} style={{ minHeight, alignContent: 'center' }}>
      {icon && (
        <span aria-hidden="true" css={iconCss}>
          {icon}
        </span>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div css={{ marginTop: 8 }}>{action}</div>}
    </section>
  );
}

export interface ErrorStateProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Обработчик кнопки «Повторить»; без него кнопки нет. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Показывать загрузку на кнопке во время повторной попытки. */
  retrying?: boolean;
  /** Технические детали (код ошибки, requestId). */
  details?: ReactNode;
  /** Дополнительное действие рядом с «Повторить» (например, «На главную»). */
  secondaryAction?: ReactNode;
  minHeight?: number | string;
  className?: string;
}

export function ErrorState({
  title = 'Не удалось загрузить данные',
  description = 'Проверьте соединение и попробуйте ещё раз.',
  onRetry,
  retryLabel = 'Повторить',
  retrying = false,
  details,
  secondaryAction,
  minHeight,
  className,
}: ErrorStateProps) {
  return (
    <section role="alert" css={errorStateCss} className={className} style={{ minHeight, alignContent: 'center' }}>
      <span aria-hidden="true" css={errorIconCss}>!</span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {details && <p css={detailsCss}>{details}</p>}
      {(onRetry || secondaryAction) && (
        <div css={actionsCss}>
          {onRetry && (
            <Button variant="secondary" size="sm" loading={retrying} onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
          {secondaryAction}
        </div>
      )}
    </section>
  );
}
