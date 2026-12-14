import { Global, css } from '@emotion/react';
import { reducedMotionCss, tokens as t } from './tokens';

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
        css`
          @media (forced-colors: none) {
            ::selection { color: ${t.color.pineDeep}; background: ${t.color.lime}; }
            :root { scrollbar-color: #78968a ${t.color.surfaceSoft}; }
            :is(input, textarea) { caret-color: ${t.color.pine}; }
            :is(button, a, [role='combobox']) { -webkit-tap-highlight-color: transparent; }
          }
        `,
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
