import { css, keyframes } from '@emotion/react';
import { tokens as t } from '../tokens';

export interface SkeletonProps {
  /** Ширина (px или CSS). По умолчанию 100%. */
  width?: number | string;
  /** Высота — обязательна, чтобы заранее зарезервировать место (без CLS). */
  height: number | string;
  radius?: number | string;
  /** Несколько строк текста: высота — у каждой строки. */
  lines?: number;
  /** Зазор между строками, px. */
  gap?: number;
  className?: string;
}

const shimmer = keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;
const blockCss = css`
  display: block;
  background: linear-gradient(90deg, ${t.color.track} 0%, #f1f4f0 50%, ${t.color.track} 100%);
  background-size: 200% 100%;
  animation: ${shimmer} 1.6s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
  }
`;

const px = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);

/** Плейсхолдер загрузки с зарезервированной высотой. Скрыт от скринридеров. */
export function Skeleton({ width = '100%', height, radius = t.radius.xs, lines = 1, gap = 8, className }: SkeletonProps) {
  if (lines <= 1) {
    return (
      <span
        aria-hidden="true"
        data-skeleton=""
        className={className}
        css={blockCss}
        style={{ width: px(width), height: px(height), borderRadius: px(radius) }}
      />
    );
  }
  return (
    <span aria-hidden="true" data-skeleton="" className={className} css={{ display: 'grid', gap }} style={{ width: px(width) }}>
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          css={blockCss}
          style={{ height: px(height), borderRadius: px(radius), width: i === lines - 1 ? '62%' : '100%' }}
        />
      ))}
    </span>
  );
}
