import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
export type ActionPillTone = 'pine' | 'neutral' | 'lime';
interface PillCommon {
    tone?: ActionPillTone;
    /** Иконка/символ справа, например «↗». Скрыта от скринридеров. */
    trailing?: ReactNode;
    leading?: ReactNode;
    children: ReactNode;
}
export type ActionPillProps = (PillCommon & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    href?: undefined;
}) | (PillCommon & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    href: string;
});
/** Компактная кнопка-ссылка для действий вроде «К цитате ↗» или «В повестку». */
export declare const ActionPill: import("react").ForwardRefExoticComponent<ActionPillProps & import("react").RefAttributes<HTMLButtonElement | HTMLAnchorElement>>;
export {};
