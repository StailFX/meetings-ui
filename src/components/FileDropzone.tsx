import { css } from '@emotion/react';
import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { tokens as t, transition } from '../tokens';
import { UploadIcon } from '../icons';
import { visuallyHidden } from '../styles';
import { joinIds, useFieldsetDisabled } from '../utils';
import { Button } from './Button';
import { ProgressBar } from './Progress';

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

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  const units = ['КБ', 'МБ', 'ГБ'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1).replace('.', ',')} ${units[i]}`;
}

/** Проверка файла по строке accept (расширения, mime, mime/*). */
export function matchesAccept(file: Pick<File, 'name' | 'type'>, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return accept
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
}

const zoneCss = css`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 24px 16px;
  border: 1.5px dashed ${t.color.lineInput};
  border-radius: ${t.radius.lg};
  background: ${t.color.surfaceSoft};
  font-family: ${t.font.sans};
  text-align: center;
  cursor: pointer;
  transition: ${transition(['border-color', 'background-color'], 'fast')};

  &:hover:not([data-disabled='true']) {
    border-color: ${t.color.pine};
  }
  &[data-dragging='true'] {
    border-color: ${t.color.pine};
    background: ${t.color.pineSoft};
  }
  &[data-invalid='true'] {
    border-color: ${t.color.coral};
  }
  &[data-disabled='true'] {
    background: ${t.color.disabledBg};
    border-color: ${t.color.line};
    color: ${t.color.disabledInk};
    cursor: not-allowed;
  }
`;
const titleCss = css`
  margin: 0;
  color: ${t.color.ink};
  font-size: ${t.font.size.md};
  font-weight: ${t.font.weight.semibold};
`;
const smallCss = css`
  margin: 0;
  color: ${t.color.muted};
  font-size: ${t.font.size.xs};
`;

/** Загрузка файлов: drag and drop + кнопка выбора, проверка accept/размера, прогресс. */
export function FileDropzone({
  accept,
  maxSize,
  multiple = false,
  disabled = false,
  onFiles,
  onReject,
  label = 'Перетащите файл сюда',
  hint,
  error,
  buttonLabel = 'Выбрать файл',
  dropLabel = 'Отпустите, чтобы загрузить',
  progress,
  progressLabel = 'Загрузка',
  status,
  className,
  id,
}: FileDropzoneProps) {
  const auto = useId();
  const baseId = id ?? `rdz-${auto}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const busy = typeof progress === 'number';
  const inactive = useFieldsetDisabled(rootRef, disabled) || busy;

  const autoHint = [
    accept ? `Форматы: ${accept.split(',').map((s) => s.trim()).join(', ')}` : null,
    maxSize ? `до ${formatBytes(maxSize)}` : null,
  ]
    .filter(Boolean)
    .join(', ');
  const hintText = hint ?? (autoHint || null);
  const hintId = hintText ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;

  const handle = (list: FileList | File[] | null) => {
    if (!list || inactive) return;
    const files = Array.from(list);
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    files.forEach((file, i) => {
      if (!multiple && i > 0) rejected.push({ file, reason: 'count', message: 'Можно загрузить только один файл' });
      else if (!matchesAccept(file, accept)) rejected.push({ file, reason: 'type', message: `Формат файла «${file.name}» не поддерживается` });
      else if (maxSize != null && file.size > maxSize)
        rejected.push({ file, reason: 'size', message: `Файл «${file.name}» больше ${formatBytes(maxSize)}` });
      else accepted.push(file);
    });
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
        <p id={`${baseId}-label`} css={titleCss}>
          {dragging ? dropLabel : label}
        </p>
        {hintText && (
          <p id={hintId} css={smallCss}>
            {hintText}
          </p>
        )}
        <Button
          variant="secondary"
          size="sm"
          css={{ '@media (max-width: 900px), (pointer: coarse)': { minHeight: 44 } }}
          disabled={inactive}
          aria-describedby={joinIds(errorId, hintId)}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </Button>
        {status && (
          <p css={smallCss} aria-live="polite">
            {status}
          </p>
        )}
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
      {error && (
        <p id={errorId} role="alert" css={[smallCss, { color: t.color.coral, fontWeight: t.font.weight.medium }]}>
          {error}
        </p>
      )}
    </div>
  );
}
