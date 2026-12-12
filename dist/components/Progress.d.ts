import { type ReactNode } from 'react';
export type ProgressTone = 'auto' | 'pine' | 'amber' | 'coral';
export interface ProgressCommonProps {
    value?: number;
    min?: number;
    max?: number;
    /** Видимая подпись над полосой. */
    label?: ReactNode;
    /** Текст значения справа от подписи; по умолчанию «NN%». */
    valueText?: string;
    /** Скрыть строку подписи (aria-label обязателен). */
    hideLabel?: boolean;
    'aria-label'?: string;
    /** 'auto' — цвет по порогам: ≥75% amber, ≥90% coral. */
    tone?: ProgressTone;
    /** Пороги в процентах [warn, danger]. По умолчанию [75, 90]. */
    thresholds?: [number, number];
    /** Высота полосы, px. По умолчанию 12. */
    height?: number;
    className?: string;
}
/** Цвет по порогам: <warn — pine, ≥warn — amber, ≥danger — coral. */
export declare function toneForPercent(pct: number, [warn, danger]?: [number, number]): Exclude<ProgressTone, 'auto'>;
/** Прогресс операции (role="progressbar"); без value — неопределённый. */
export declare function ProgressBar(props: ProgressCommonProps): import("@emotion/react/jsx-runtime").JSX.Element;
/** Измеритель заполненности, например лимит тарифа (role="meter"), цвет по порогам 75/90%. */
export declare function Meter(props: ProgressCommonProps): import("@emotion/react/jsx-runtime").JSX.Element;
