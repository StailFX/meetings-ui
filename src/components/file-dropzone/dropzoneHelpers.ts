export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
  message: string;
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

export function buildAutoHint(accept?: string, maxSize?: number): string {
  return [
    accept ? `Форматы: ${accept.split(',').map((s) => s.trim()).join(', ')}` : null,
    maxSize ? `до ${formatBytes(maxSize)}` : null,
  ]
    .filter(Boolean)
    .join(', ');
}

export function partitionDroppedFiles(
  list: FileList | File[],
  options: { accept?: string; maxSize?: number; multiple: boolean },
): { accepted: File[]; rejected: FileRejection[] } {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  Array.from(list).forEach((file, i) => {
    if (!options.multiple && i > 0) {
      rejected.push({ file, reason: 'count', message: 'Можно загрузить только один файл' });
    } else if (!matchesAccept(file, options.accept)) {
      rejected.push({ file, reason: 'type', message: `Формат файла «${file.name}» не поддерживается` });
    } else if (options.maxSize != null && file.size > options.maxSize) {
      rejected.push({ file, reason: 'size', message: `Файл «${file.name}» больше ${formatBytes(options.maxSize)}` });
    } else {
      accepted.push(file);
    }
  });
  return { accepted, rejected };
}
