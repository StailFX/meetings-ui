export interface BrojsFeatureEntry {
  on?: unknown;
  key?: unknown;
  value?: unknown;
  [prop: string]: unknown;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseBooleanPrimitive(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
    return undefined;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1' || normalized === 'on' || normalized === 'yes') {
      return true;
    }
    if (normalized === 'false' || normalized === '0' || normalized === 'off' || normalized === 'no') {
      return false;
    }
  }
  return undefined;
}

/** Parses boolean/number/string literals and BroJS feature objects `{ on, key, value }`. */
export function parseBooleanFeatureValue(raw: unknown): boolean | undefined {
  const direct = parseBooleanPrimitive(raw);
  if (direct !== undefined) return direct;

  if (isRecord(raw)) {
    const entry = raw as BrojsFeatureEntry;
    const onParsed = parseBooleanPrimitive(entry.on);
    if (onParsed === false) return false;
    if (entry.value !== undefined && entry.value !== null && entry.value !== '') {
      const valueParsed = parseBooleanPrimitive(entry.value);
      if (valueParsed !== undefined) return valueParsed;
    }
    if (onParsed === true) return true;
  }
  return undefined;
}
