import type { BrojsVirtualModule } from './hosts';

export interface BrojsFeatureEntry {
  on?: unknown;
  key?: unknown;
  value?: unknown;
  [prop: string]: unknown;
}

export type FeatureBag = Record<string, unknown> | BrojsVirtualModule | null | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBooleanPrimitive(value: unknown): boolean | undefined {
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

function safeCall<T>(fn: () => T): T | undefined {
  try {
    return fn();
  } catch {
    return undefined;
  }
}

function hasOwn(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/** Reads a feature flag from a plain map, BroJS virtual module, or `{ features: { [app]: map } }` bag. */
export function readFeatureFlag(
  bag: FeatureBag,
  key: string,
  appName?: string | readonly string[],
): unknown {
  if (!isRecord(bag)) return undefined;

  const apps = appName === undefined ? [] : Array.isArray(appName) ? appName : [appName];
  if (apps.length > 0) {
    const vm = bag as BrojsVirtualModule;
    const nestedFeatures = isRecord(bag.features) ? bag.features : undefined;
    for (const app of apps) {
      const direct = safeCall(() => vm.getFeatureValue?.(app, key));
      if (direct !== undefined && direct !== null) return direct;
      const appMap = safeCall(() => vm.getFeatures?.(app));
      if (isRecord(appMap) && hasOwn(appMap, key)) return appMap[key];
      const globalMap = nestedFeatures && hasOwn(nestedFeatures, app) ? nestedFeatures[app] : undefined;
      if (isRecord(globalMap) && hasOwn(globalMap, key)) return globalMap[key];
    }
  }

  return hasOwn(bag, key) ? bag[key] : undefined;
}

/** Resolves a boolean feature flag: `ff_<key>` query override -> raw value -> fallback. */
export function resolveBooleanFeature(
  key: string,
  rawValue: unknown,
  search?: string,
  fallback = true,
): boolean {
  const effectiveSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined' && window.location
        ? window.location.search
        : '';

  if (effectiveSearch) {
    try {
      const params = new URLSearchParams(
        effectiveSearch.startsWith('?') ? effectiveSearch.slice(1) : effectiveSearch,
      );
      const override = params.get(`ff_${key}`);
      if (override !== null) {
        const parsedOverride = parseBooleanPrimitive(override);
        if (parsedOverride !== undefined) return parsedOverride;
      }
    } catch {
      // Ignore malformed query strings and fall through.
    }
  }

  const parsedRaw = parseBooleanFeatureValue(rawValue);
  return parsedRaw !== undefined ? parsedRaw : fallback;
}
