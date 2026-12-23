import { css } from '@emotion/react';
import { tokens } from './themeTokens';

/** Длительности переходов (press 80 мс, hover 120 мс, route 180 мс, fast/base/slow 160/240/320 мс) и общий easing. */
export const motion = {
  press: '80ms',
  hover: '120ms',
  route: '180ms',
  fast: '160ms',
  base: '240ms',
  slow: '320ms',
  ms: { fast: 160, base: 240, slow: 320 },
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

export type Motion = typeof motion;

/** Хелпер: `transition('opacity', 'fast')` → "opacity 160ms cubic-bezier(...)". */
export function transition(
  props: string | string[],
  speed: 'press' | 'hover' | 'route' | 'fast' | 'base' | 'slow' = 'base',
): string {
  const list = Array.isArray(props) ? props : [props];
  return list.map((p) => `${p} ${motion[speed]} ${motion.easing}`).join(', ');
}

/** Глобально отключает движение при `prefers-reduced-motion: reduce`. */
export const reducedMotionCss = css`
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-delay: 0ms !important;
      transition-delay: 0ms !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;

export const focusRing = css`
  outline: 2px solid ${tokens.color.pine};
  outline-offset: 2px;
`;
