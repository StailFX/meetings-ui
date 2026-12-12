import { type ReactNode } from 'react';
export type CheckedState = boolean | 'mixed';
export interface CheckboxProps {
    label: ReactNode;
    description?: ReactNode;
    checked?: CheckedState;
    defaultChecked?: CheckedState;
    onChange?: (checked: boolean) => void;
    disabled?: boolean;
    /** Для отправки формы: скрытое поле со значением value, когда отмечено. */
    name?: string;
    value?: string;
    id?: string;
    className?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
}
/** Чекбокс без нативного input: role="checkbox", Space переключает, поддерживает "mixed". */
export declare function Checkbox({ label, description, checked, defaultChecked, onChange, disabled, name, value, id, className, 'aria-describedby': describedBy, 'aria-invalid': invalid, }: CheckboxProps): import("@emotion/react/jsx-runtime").JSX.Element;
