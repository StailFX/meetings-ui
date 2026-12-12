import { type ReactNode } from 'react';
export interface TabItem<V extends string = string> {
    value: V;
    label: ReactNode;
    content: ReactNode;
    disabled?: boolean;
    /** Счётчик/бейдж справа от названия. */
    badge?: ReactNode;
}
export interface TabsProps<V extends string = string> {
    items: ReadonlyArray<TabItem<V>>;
    value?: V;
    defaultValue?: V;
    onChange?: (value: V) => void;
    /** automatic — вкладка активируется стрелками; manual — Enter/Space. */
    activation?: 'automatic' | 'manual';
    'aria-label'?: string;
    className?: string;
    /** Не размонтировать неактивные панели (сохранить состояние). */
    keepMounted?: boolean;
}
/** Вкладки (APG Tabs): стрелки, Home/End, roving tabindex. */
export declare function Tabs<V extends string = string>({ items, value, defaultValue, onChange, activation, 'aria-label': ariaLabel, className, keepMounted, }: TabsProps<V>): import("@emotion/react/jsx-runtime").JSX.Element;
