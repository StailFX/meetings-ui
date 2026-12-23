import { CONTROL_CHARS_RE, normalizeOrigins } from './urlHelpers';

export interface SafeNavigationHrefOptions {
  /** Allow absolute https:// URLs. Default: true. */
  allowHttps?: boolean;
  /** Allow same-origin relative paths starting with '/'. Default: true. */
  allowRelative?: boolean;
  /** Allow hash-only hrefs starting with '#'. Default: false. */
  allowHash?: boolean;
  /** Optional allowlist of origins for absolute https:// URLs. */
  allowedOrigins?: readonly string[];
}

export function resolveSafeNavigationHref(
  raw: unknown,
  fallback: string,
  options: SafeNavigationHrefOptions = {},
): string {
  const { allowHttps = true, allowRelative = true, allowHash = false, allowedOrigins } = options;
  if (typeof raw !== 'string' || CONTROL_CHARS_RE.test(raw)) return fallback;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('\\')) return fallback;

  if (trimmed.startsWith('/')) {
    if (!allowRelative || trimmed.startsWith('//')) return fallback;
    return trimmed;
  }

  if (trimmed.startsWith('#')) {
    return allowHash ? trimmed : fallback;
  }

  if (!allowHttps) return fallback;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return fallback;
    }
    if (allowedOrigins !== undefined) {
      const allowedSet = normalizeOrigins(allowedOrigins);
      if (!allowedSet.has(parsed.origin.toLowerCase())) return fallback;
    }
    return parsed.href;
  } catch {
    return fallback;
  }
}
