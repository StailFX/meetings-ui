export const BROJS_HOSTS: ReadonlySet<string> = new Set([
  'ift-1.brojs.ru',
  'static.brojs.ru',
]);

export const FIRE_VIRTUAL_MODULE_URL = 'https://brojs.ru/virtual-module.js';
export const BROJS_VIRTUAL_MODULE_URL = FIRE_VIRTUAL_MODULE_URL;

export interface HostLocationLike {
  hostname?: string;
  origin?: string;
  search?: string;
}

export interface BrojsVirtualModule {
  getConfigValue?: (key: string) => unknown;
  getFeatureValue?: (appName: string, key: string, fallback?: unknown) => unknown;
  getFeatures?: (appName: string) => Record<string, unknown> | undefined;
  getNavigationValue?: (key: string) => unknown;
  [key: string]: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractHostname(input?: string | HostLocationLike | null): string {
  if (typeof input === 'string') return input.trim().toLowerCase();
  if (input && typeof input === 'object') {
    if (typeof input.hostname === 'string' && input.hostname.trim()) {
      return input.hostname.trim().toLowerCase();
    }
    if (typeof input.origin === 'string' && input.origin.trim()) {
      try {
        return new URL(input.origin).hostname.toLowerCase();
      } catch {
        return '';
      }
    }
    return '';
  }
  if (input === undefined && typeof window !== 'undefined' && window.location) {
    return (window.location.hostname ?? '').trim().toLowerCase();
  }
  return '';
}

export function isBrojsHost(hostname?: string | HostLocationLike | null): boolean {
  const host = extractHostname(hostname);
  return host.length > 0 && BROJS_HOSTS.has(host);
}

function hasBrojsApi(value: Record<string, unknown>): boolean {
  return (
    typeof value.getConfigValue === 'function' ||
    typeof value.getFeatureValue === 'function' ||
    typeof value.getFeatures === 'function' ||
    typeof value.getNavigationValue === 'function'
  );
}

export function unwrapVirtualModule<T = BrojsVirtualModule>(mod: unknown): T | undefined {
  if (!isRecord(mod)) return undefined;
  if (hasBrojsApi(mod)) return mod as T;
  if (isRecord(mod.default)) {
    if (hasBrojsApi(mod.default)) return mod.default as T;
    if (isRecord(mod.default.default) && hasBrojsApi(mod.default.default)) {
      return mod.default.default as T;
    }
    return mod.default as T;
  }
  return undefined;
}
