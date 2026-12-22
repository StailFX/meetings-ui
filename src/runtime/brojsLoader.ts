import { FIRE_VIRTUAL_MODULE_URL, unwrapVirtualModule, type BrojsVirtualModule } from './hosts';

export interface BrojsSystemLoader {
  import?: (specifier: string) => Promise<unknown>;
}

export interface LoadBrojsVirtualModuleOptions {
  system?: BrojsSystemLoader;
  importer?: (specifier: string) => Promise<unknown>;
}

function resolveImporter(
  options?: LoadBrojsVirtualModuleOptions,
): ((specifier: string) => Promise<unknown>) | undefined {
  if (typeof options?.importer === 'function') return options.importer;
  const sys =
    options?.system ??
    (typeof window !== 'undefined'
      ? (window as Window & { System?: BrojsSystemLoader }).System
      : undefined);
  return typeof sys?.import === 'function' ? sys.import.bind(sys) : undefined;
}

/** Loads BroJS virtual-module via System.import with timeout protection and safe unwrapping. */
export async function loadBrojsVirtualModule<T = BrojsVirtualModule>(
  url: string = FIRE_VIRTUAL_MODULE_URL,
  timeoutMs = 4000,
  options?: LoadBrojsVirtualModuleOptions,
): Promise<T | undefined> {
  const importer = resolveImporter(options);
  if (!importer) return undefined;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const loadPromise = Promise.resolve()
      .then(() => importer(url))
      .catch(() => undefined);

    const loaded =
      Number.isFinite(timeoutMs) && timeoutMs > 0
        ? await Promise.race([
            loadPromise,
            new Promise<undefined>((resolve) => {
              timer = setTimeout(() => resolve(undefined), timeoutMs);
            }),
          ])
        : await loadPromise;

    return unwrapVirtualModule<T>(loaded);
  } catch {
    return undefined;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** Generates a request correlation / idempotency ID using crypto.randomUUID with fallback. */
export function createRequestId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
