export interface TagBatchOptions {
  max?: number;
  allowDuplicates: boolean;
  validate?: (tag: string) => string | null;
}

export function addTagBatch(
  current: readonly string[],
  raw: readonly string[],
  { max, allowDuplicates, validate }: TagBatchOptions,
): { next: string[]; error: string | null; changed: boolean } {
  let next = [...current];
  let error: string | null = null;
  for (const r of raw) {
    const tag = r.trim();
    if (!tag) continue;
    if (max != null && next.length >= max) {
      error = `Не больше ${max}`;
      break;
    }
    if (!allowDuplicates && next.some((x) => x.toLowerCase() === tag.toLowerCase())) continue;
    const v = validate?.(tag) ?? null;
    if (v) {
      error = v;
      continue;
    }
    next = [...next, tag];
  }
  return { next, error, changed: next.length !== current.length };
}
