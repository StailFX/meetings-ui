import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { tokens as t } from '../../tokens';
import { UploadIcon } from '../../icons';
import { visuallyHidden } from '../../styles';
import { joinIds, useFieldsetDisabled } from '../../utils';
import { Button } from '../Button';
import { ProgressBar } from '../Progress';
import {
  buildAutoHint,
  partitionDroppedFiles,
  type FileRejection,
  type FileRejectionReason,
} from './dropzoneHelpers';
import { errorTextCss, mobileBtnCss, smallCss, titleCss, zoneCss } from './fileDropzone.styles';

export { formatBytes, matchesAccept } from './dropzoneHelpers';
export type { FileRejection, FileRejectionReason };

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

/** Загрузка файлов: drag and drop + кнопка выбора, проверка accept/размера, прогресс. */
export function FileDropzone({
  accept, maxSize, multiple = false, disabled = false, onFiles, onReject,
  label = 'Перетащите файл сюда', hint, error, buttonLabel = 'Выбрать файл',
  dropLabel = 'Отпустите, чтобы загрузить', progress, progressLabel = 'Загрузка',
  status, className, id,
}: FileDropzoneProps) {
  const auto = useId();
  const baseId = id ?? `rdz-${auto}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const busy = typeof progress === 'number';
  const inactive = useFieldsetDisabled(rootRef, disabled) || busy;

  const hintText = hint ?? (buildAutoHint(accept, maxSize) || null);
  const hintId = hintText ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;

  const handle = (list: FileList | File[] | null) => {
    if (!list || inactive) return;
    const { accepted, rejected } = partitionDroppedFiles(list, { accept, maxSize, multiple });
    if (accepted.length) onFiles(accepted);
    if (rejected.length) onReject?.(rejected);
  };

  const onDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (inactive) return;
    depth.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = inactive ? 'none' : 'copy';
  };
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    handle(e.dataTransfer?.files ?? null);
  };

  return (
    <div ref={rootRef} className={className} css={{ display: 'grid', gap: 6 }}>
      <div
        css={zoneCss}
        data-dragging={dragging || undefined}
        data-disabled={inactive || undefined}
        data-invalid={error ? true : undefined}
        aria-busy={busy || undefined}
        onClick={(e) => {
          if (inactive || (e.target as HTMLElement).closest('button')) return;
          inputRef.current?.click();
        }}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <span aria-hidden="true" css={{ color: t.color.pine, display: 'inline-flex' }}>
          <UploadIcon width={22} height={22} />
        </span>
        <p id={`${baseId}-label`} css={titleCss}>{dragging ? dropLabel : label}</p>
        {hintText && <p id={hintId} css={smallCss}>{hintText}</p>}
        <Button variant="secondary" size="sm" css={mobileBtnCss} disabled={inactive} aria-describedby={joinIds(errorId, hintId)} onClick={() => inputRef.current?.click()}>
          {buttonLabel}
        </Button>
        {status && <p css={smallCss} aria-live="polite">{status}</p>}
        <input
          ref={inputRef}
          id={baseId}
          type="file"
          css={visuallyHidden}
          tabIndex={-1}
          aria-hidden="true"
          accept={accept}
          multiple={multiple}
          disabled={inactive}
          onChange={(e) => {
            handle(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {busy && <ProgressBar value={progress as number} label={progressLabel} />}
      {error && <p id={errorId} role="alert" css={errorTextCss}>{error}</p>}
    </div>
  );
}
