import { css } from '@emotion/react';
import { type ReactNode } from 'react';
import { tokens as t } from '../tokens';
import { Button } from './Button';

const stateCss = css`
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 32px 20px;
  border: 1px dashed ${t.color.lineStrong};
  border-radius: ${t.radius.lg};
  background: ${t.color.surfaceSoft};
  font-family: ${t.font.sans};
  text-align: center;
  h3 {
    margin: 0;
    color: ${t.color.heading};
    font-size: ${t.font.size.base};
    font-weight: ${t.font.weight.semibold};
  }
  p {
    max-width: 46ch;
    margin: 0;
    color: ${t.color.muted};
    font-size: ${t.font.size.md};
    line-height: 1.5;
  }
`;
const iconCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 4px;
  border-radius: 50%;
  background: ${t.color.pineSoft};
  color: ${t.color.pine};
  font-size: 20px;
`;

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
    <section
      role="alert"
      css={[stateCss, { borderColor: 'rgba(201, 74, 61, 0.35)', background: t.color.coralSoft }]}
      className={className}
      style={{ minHeight, alignContent: 'center' }}
    >
      <span aria-hidden="true" css={[iconCss, { background: '#f6d9d5', color: t.color.coral }]}>
        !
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {details && <p css={{ fontSize: t.font.size.xs, fontFamily: 'ui-monospace, Menlo, monospace' }}>{details}</p>}
      {(onRetry || secondaryAction) && (
        <div css={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 8 }}>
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
