import { type ReactNode } from 'react';
export type FileRejectionReason = 'type' | 'size' | 'count';
export interface FileRejection {
    file: File;
    reason: FileRejectionReason;
    message: string;
}
export interface FileDropzoneProps {
    /** Как у input[accept]: ".mp3,.wav,audio/*". */
    accept?: string;
    /** Максимальный размер файла в байтах. */
    maxSize?: number;
    multiple?: boolean;
    disabled?: boolean;
    /** Принятые файлы. */
    onFiles: (files: File[]) => void;
    /** Отклонённые файлы с причиной. */
    onReject?: (rejections: FileRejection[]) => void;
    label?: ReactNode;
    /** Подсказка под заголовком; по умолчанию собирается из accept и maxSize. */
    hint?: ReactNode;
    error?: ReactNode;
    buttonLabel?: string;
    dropLabel?: ReactNode;
    /** 0–100 — показать прогресс загрузки; null/undefined — скрыть. */
    progress?: number | null;
    progressLabel?: ReactNode;
    /** Строка статуса (имя выбранного файла и т.п.). */
    status?: ReactNode;
    className?: string;
    id?: string;
}
export declare function formatBytes(bytes: number): string;
/** Проверка файла по строке accept (расширения, mime, mime/*). */
export declare function matchesAccept(file: Pick<File, 'name' | 'type'>, accept?: string): boolean;
/** Загрузка файлов: drag and drop + кнопка выбора, проверка accept/размера, прогресс. */
export declare function FileDropzone({ accept, maxSize, multiple, disabled, onFiles, onReject, label, hint, error, buttonLabel, dropLabel, progress, progressLabel, status, className, id, }: FileDropzoneProps): import("@emotion/react/jsx-runtime").JSX.Element;
