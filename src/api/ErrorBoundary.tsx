import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../components/Button';
import { ErrorState } from '../components/States';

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

function ErrorBoundaryKey({ children }: { children: ReactNode }) {
  return <>{children}</>;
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
