import { useRef, useState, type ChangeEvent, type DragEvent, type MouseEvent } from 'react';
import { useFieldsetDisabled } from '../../utils';
import { partitionDroppedFiles, type FileRejection } from './dropzoneHelpers';

export interface UseDropzoneOptions {
  accept?: string;
  maxSize?: number;
  multiple: boolean;
  disabled: boolean;
  progress?: number | null;
  onFiles: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
}

export function useDropzoneState({
  accept, maxSize, multiple, disabled, progress, onFiles, onReject,
}: UseDropzoneOptions) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const busy = typeof progress === 'number';
  const inactive = useFieldsetDisabled(rootRef, disabled) || busy;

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
  const onZoneClick = (e: MouseEvent<HTMLDivElement>) => {
    if (inactive || (e.target instanceof Element && e.target.closest('button'))) return;
    inputRef.current?.click();
  };
  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handle(e.target.files);
    e.target.value = '';
  };

  return {
    rootRef, inputRef, dragging, busy, inactive,
    onDragEnter, onDragLeave, onDragOver, onDrop, onZoneClick, onInputChange,
    openPicker: () => inputRef.current?.click(),
  };
}
