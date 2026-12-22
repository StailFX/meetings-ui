import { type ReactNode } from 'react';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** мс до автоскрытия; 0 — не скрывать. По умолчанию 5000, для error — 8000. */
  duration?: number;
  action?: { label: string; onClick: () => void };
  id?: string;
}

export interface ToastItem extends Omit<ToastOptions, 'tone' | 'duration'> {
  tone: ToastTone;
  duration: number;
  id: string;
}

export interface ToastApi {
  show: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  success: (title: ReactNode, description?: ReactNode) => string;
  warning: (title: ReactNode, description?: ReactNode) => string;
  error: (title: ReactNode, description?: ReactNode) => string;
  info: (title: ReactNode, description?: ReactNode) => string;
}

export interface InternalToastItem extends ToastItem {
  version: number;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Максимум одновременно видимых уведомлений. */
  limit?: number;
  /** Контейнер для портала; по умолчанию document.body. */
  portalContainer?: Element | null;
}
