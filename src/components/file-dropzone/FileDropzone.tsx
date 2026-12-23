import { useId, type ReactNode } from 'react';
import { tokens as t } from '../../tokens';
import { UploadIcon } from '../../icons';
import { visuallyHidden } from '../../styles';
import { joinIds } from '../../utils';
import { Button } from '../Button';
import { ProgressBar } from '../Progress';
import { buildAutoHint, type FileRejection, type FileRejectionReason } from './dropzoneHelpers';
import { errorTextCss, mobileBtnCss, smallCss, titleCss, zoneCss } from './fileDropzone.styles';
import { useDropzoneState } from './useDropzoneState';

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
  const s = useDropzoneState({ accept, maxSize, multiple, disabled, progress, onFiles, onReject });
  const hintText = hint ?? (buildAutoHint(accept, maxSize) || null);
  const hintId = hintText ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;

  return (
    <div ref={s.rootRef} className={className} css={{ display: 'grid', gap: 6 }}>
      <div
        css={zoneCss}
        data-dragging={s.dragging || undefined}
        data-disabled={s.inactive || undefined}
        data-invalid={error ? true : undefined}
        aria-busy={s.busy || undefined}
        onClick={s.onZoneClick}
        onDragEnter={s.onDragEnter}
        onDragLeave={s.onDragLeave}
        onDragOver={s.onDragOver}
        onDrop={s.onDrop}
      >
        <span aria-hidden="true" css={{ color: t.color.pine, display: 'inline-flex' }}>
          <UploadIcon width={22} height={22} />
        </span>
        <p id={`${baseId}-label`} css={titleCss}>{s.dragging ? dropLabel : label}</p>
        {hintText && <p id={hintId} css={smallCss}>{hintText}</p>}
        <Button variant="secondary" size="sm" css={mobileBtnCss} disabled={s.inactive} aria-describedby={joinIds(errorId, hintId)} onClick={s.openPicker}>
          {buttonLabel}
        </Button>
        {status && <p css={smallCss} aria-live="polite">{status}</p>}
        <input
          ref={s.inputRef}
          id={baseId}
          type="file"
          css={visuallyHidden}
          tabIndex={-1}
          aria-hidden="true"
          accept={accept}
          multiple={multiple}
          disabled={s.inactive}
          onChange={s.onInputChange}
        />
      </div>
      {s.busy && <ProgressBar value={progress as number} label={progressLabel} />}
      {error && <p id={errorId} role="alert" css={errorTextCss}>{error}</p>}
    </div>
  );
}
