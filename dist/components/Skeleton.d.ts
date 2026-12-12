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
/** Плейсхолдер загрузки с зарезервированной высотой. Скрыт от скринридеров. */
export declare function Skeleton({ width, height, radius, lines, gap, className }: SkeletonProps): import("@emotion/react/jsx-runtime").JSX.Element;
