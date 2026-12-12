import { type ReactNode } from 'react';
export interface DisclosureProps {
    /** Содержимое кнопки-заголовка. */
    summary: ReactNode;
    children: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
    /** Уровень заголовка-обёртки кнопки (h2…h6) или без заголовка. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    className?: string;
    variant?: 'card' | 'plain';
}
/** Раскрывающийся блок (APG Disclosure) без details/summary, анимация grid-template-rows. */
export declare function Disclosure({ summary, children, open, defaultOpen, onOpenChange, disabled, headingLevel, className, variant, }: DisclosureProps): import("@emotion/react/jsx-runtime").JSX.Element;
