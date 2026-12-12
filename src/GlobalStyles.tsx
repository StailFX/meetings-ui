import { Global, css } from '@emotion/react';
import { reducedMotionCss } from './tokens';

export interface ReplicaGlobalStylesProps {
  /** Добавить `scrollbar-gutter: stable` на html, чтобы страница не прыгала. По умолчанию true. */
  stableScrollbar?: boolean;
}

/** Глобальные стили кита: prefers-reduced-motion и стабильный скроллбар. */
export function ReplicaGlobalStyles({ stableScrollbar = true }: ReplicaGlobalStylesProps) {
  return (
    <Global
      styles={[
        reducedMotionCss,
        stableScrollbar
          ? css`
              html {
                scrollbar-gutter: stable;
              }
            `
          : null,
      ]}
    />
  );
}
