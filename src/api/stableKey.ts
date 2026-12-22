function normalizeForKey(value: unknown, ancestors: Set<object>): unknown {
  if (value === null || typeof value !== 'object') return value;
  if (ancestors.has(value)) return '[circular]';
  const maybeToJson = value as { toJSON?: () => unknown };
  if (typeof maybeToJson.toJSON === 'function') {
    ancestors.add(value);
    try {
      return normalizeForKey(maybeToJson.toJSON(), ancestors);
    } finally {
      ancestors.delete(value);
    }
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item) => normalizeForKey(item, ancestors));
    }
    const record = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      out[key] = normalizeForKey(record[key], ancestors);
    }
    return out;
  } finally {
    ancestors.delete(value);
  }
}

/** Версия JSON.stringify, устойчивая к порядку ключей, для сравнения key/input. */
export function stableKey(value: unknown): string {
  const normalized = normalizeForKey(value, new Set<object>());
  const json = JSON.stringify(normalized);
  return json === undefined ? 'undefined' : json;
}
