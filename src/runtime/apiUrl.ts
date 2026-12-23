import { isBrojsHost } from './hosts';
import { CONTROL_CHARS_RE, isLocalHostname, normalizeOrigins } from './urlHelpers';

export const DEFAULT_TRUSTED_API_ORIGINS: readonly string[] = [
  'https://replica.readmepls.ru',
];

export interface SafeApiBaseUrlOptions {
  /** Allowlist of absolute origins. Defaults to DEFAULT_TRUSTED_API_ORIGINS. */
  allowedOrigins?: readonly string[];
  /** Allow http://localhost, 127.0.0.1, [::1] for local development. */
  allowLocalHttp?: boolean;
  /** Allow https:// hosts listed in BROJS_HOSTS. */
  allowBrojsHosts?: boolean;
  /** Trim trailing slashes (preserving root '/'). Default: true. */
  stripTrailingSlash?: boolean;
}

export function resolveSafeApiBaseUrl(
  raw: unknown,
  fallback: string,
  options: SafeApiBaseUrlOptions = {},
): string {
  if (typeof raw !== 'string' || CONTROL_CHARS_RE.test(raw)) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed ||
    /\s/.test(trimmed) ||
    trimmed.includes('\\') ||
    /[?#]/.test(trimmed) ||
    trimmed.includes('..') ||
    /%2e%2e/i.test(trimmed)
  ) {
    return fallback;
  }

  const stripTrailing = options.stripTrailingSlash ?? true;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return fallback;
    if (!stripTrailing) return trimmed;
    const normalized = trimmed.replace(/\/+$/, '');
    return normalized || '/';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return fallback;
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    return fallback;
  }

  const hasCustomAllowlist = options.allowedOrigins !== undefined;
  const allowedSet = normalizeOrigins(options.allowedOrigins ?? DEFAULT_TRUSTED_API_ORIGINS);
  const allowLocalHttp = options.allowLocalHttp ?? !hasCustomAllowlist;
  const allowBrojsHosts = options.allowBrojsHosts ?? !hasCustomAllowlist;
  const originLower = parsed.origin.toLowerCase();
  const local = isLocalHostname(parsed.hostname);

  const permitted =
    allowedSet.has(originLower) ||
    (parsed.protocol === 'http:' && allowLocalHttp && local) ||
    (parsed.protocol === 'https:' &&
      ((allowLocalHttp && local) || (allowBrojsHosts && isBrojsHost(parsed.hostname))));

  if (!permitted || (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')) {
    return fallback;
  }

  const pathname = stripTrailing ? parsed.pathname.replace(/\/+$/, '') : parsed.pathname;
  return `${parsed.origin}${pathname}`;
}
