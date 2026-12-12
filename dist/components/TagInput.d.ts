import { type FieldBaseProps } from './FormField';
export interface TagInputProps extends FieldBaseProps {
    value?: string[];
    defaultValue?: string[];
    onChange?: (tags: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    /** Максимум тегов. */
    max?: number;
    /** Проверка тега: вернуть строку-ошибку или null. */
    validate?: (tag: string) => string | null;
    /** Разрешить дубликаты (без учёта регистра). По умолчанию false. */
    allowDuplicates?: boolean;
    /** Подпись кнопки удаления для скринридера. */
    removeLabel?: (tag: string) => string;
    name?: string;
}
/** Ввод списка (участники): Enter или запятая добавляют, Backspace в пустом поле удаляет последний. */
export declare function TagInput({ value, defaultValue, onChange, placeholder, disabled, max, validate, allowDuplicates, removeLabel, name, label, hint, error, required, hideLabel, id, className, }: TagInputProps): import("@emotion/react/jsx-runtime").JSX.Element;
