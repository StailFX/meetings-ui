export const CONTROL_CHARS_RE = /[\r\n\0]/;

export function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
}

export function normalizeOrigins(origins: readonly string[]): Set<string> {
  const set = new Set<string>();
  for (const raw of origins) {
    try {
      set.add(new URL(raw).origin.toLowerCase());
    } catch {
      // Ignore malformed allowlist entries.
    }
  }
  return set;
}
