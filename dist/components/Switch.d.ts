import { type ReactNode } from 'react';
export interface SwitchProps {
    label: ReactNode;
    description?: ReactNode;
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean) => void;
    disabled?: boolean;
    name?: string;
    id?: string;
    className?: string;
    size?: 'sm' | 'md';
}
/** Переключатель: button role="switch", aria-checked, Space/Enter. */
export declare function Switch({ label, description, checked, defaultChecked, onChange, disabled, name, id, className, size, }: SwitchProps): import("@emotion/react/jsx-runtime").JSX.Element;
