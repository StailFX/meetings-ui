export interface ReplicaGlobalStylesProps {
    /** Добавить `scrollbar-gutter: stable` на html, чтобы страница не прыгала. По умолчанию true. */
    stableScrollbar?: boolean;
}
/** Глобальные стили кита: prefers-reduced-motion и стабильный скроллбар. */
export declare function ReplicaGlobalStyles({ stableScrollbar }: ReplicaGlobalStylesProps): import("@emotion/react/jsx-runtime").JSX.Element;
