import {
  BROJS_HOSTS,
  BROJS_VIRTUAL_MODULE_URL,
  DEFAULT_TRUSTED_API_ORIGINS,
  FIRE_VIRTUAL_MODULE_URL,
  SESSION_TOKEN_KEY,
  SYNC_CHANNEL_NAME,
  TRUSTED_API_ORIGIN,
  createRequestId,
  createSyncScope,
  isBrojsHost,
  isMatchingSyncScope,
  loadBrojsVirtualModule,
  normalizeSyncApiBase,
  parseBooleanFeatureValue,
  readFeatureFlag,
  resolveBooleanFeature,
  resolveSafeApiBaseUrl,
  resolveSafeNavigationHref,
  unwrapVirtualModule,
} from '../src/runtime';
import { createMfeThemePalette, tokens } from '../src';

describe('@replica/ui/runtime — hosts', () => {
  it('recognizes BroJS stand hosts case-insensitively and via location objects', () => {
    expect(BROJS_HOSTS.has('ift-1.brojs.ru')).toBe(true);
    expect(BROJS_HOSTS.has('static.brojs.ru')).toBe(true);
    expect(FIRE_VIRTUAL_MODULE_URL).toBe('https://brojs.ru/virtual-module.js');
    expect(BROJS_VIRTUAL_MODULE_URL).toBe(FIRE_VIRTUAL_MODULE_URL);

    expect(isBrojsHost('ift-1.brojs.ru')).toBe(true);
    expect(isBrojsHost('  STATIC.BROJS.RU ')).toBe(true);
    expect(isBrojsHost({ hostname: 'ift-1.brojs.ru' })).toBe(true);
    expect(isBrojsHost({ origin: 'https://static.brojs.ru' })).toBe(true);
    expect(isBrojsHost({ origin: 'not a url' })).toBe(false);
    expect(isBrojsHost({})).toBe(false);
    expect(isBrojsHost('replica.readmepls.ru')).toBe(false);
    expect(isBrojsHost('localhost')).toBe(false);
    expect(isBrojsHost(null)).toBe(false);
    expect(isBrojsHost()).toBe(false);
  });

  it('unwraps direct, default-wrapped, and double-default virtual modules safely', () => {
    const api = { getConfigValue: (k: string) => k };
    expect(unwrapVirtualModule(api)).toBe(api);
    expect(unwrapVirtualModule({ default: api })).toBe(api);
    expect(unwrapVirtualModule({ default: { default: api } })).toBe(api);
    expect(unwrapVirtualModule({ default: { custom: 42 } })).toEqual({ custom: 42 });
    expect(unwrapVirtualModule({})).toBeUndefined();
    expect(unwrapVirtualModule(null)).toBeUndefined();
    expect(unwrapVirtualModule('invalid')).toBeUndefined();
    expect(unwrapVirtualModule([])).toBeUndefined();
  });
});

describe('@replica/ui/runtime — urls', () => {
  it('validates safe relative and trusted/local/BroJS API base URLs', () => {
    expect(DEFAULT_TRUSTED_API_ORIGINS).toContain('https://replica.readmepls.ru');
    expect(resolveSafeApiBaseUrl('/api/', '/fallback')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/', '/fallback')).toBe('/');
    expect(resolveSafeApiBaseUrl('/api/', '/fallback', { stripTrailingSlash: false })).toBe('/api/');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api/', '/fallback')).toBe('https://replica.readmepls.ru/api');
    expect(resolveSafeApiBaseUrl('https://ift-1.brojs.ru/api/', '/fallback')).toBe('https://ift-1.brojs.ru/api');
    expect(resolveSafeApiBaseUrl('http://localhost:8000/api/', '/fallback')).toBe('http://localhost:8000/api');
    expect(resolveSafeApiBaseUrl('http://127.0.0.1:8080/v1', '/fallback')).toBe('http://127.0.0.1:8080/v1');
    expect(resolveSafeApiBaseUrl('https://custom.example.org/api/', '/fallback', { allowedOrigins: ['https://custom.example.org', 'bad-entry'] })).toBe(
      'https://custom.example.org/api',
    );
  });

  it('rejects CRLF, userinfo, search, hash, traversal, protocol-relative, and untrusted origins for API base URLs', () => {
    expect(resolveSafeApiBaseUrl(undefined, '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api\r\nX-Injected: 1', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api\0x', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('//evil.com/api', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/\\evil.com', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api/../secret', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api/%2e%2e/secret', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api/../secret', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api/%2e%2e/secret', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api?x=1', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('/api#frag', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://user:pass@replica.readmepls.ru/api', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api?token=1', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api#hash', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api?', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://evil.example.com/api', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('http://replica.readmepls.ru/api', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('javascript:alert(1)', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('not-a-url', '/api')).toBe('/api');
    expect(resolveSafeApiBaseUrl('http://localhost:8000/api', '/api', { allowLocalHttp: false })).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://ift-1.brojs.ru/api', '/api', { allowBrojsHosts: false })).toBe('/api');
    expect(resolveSafeApiBaseUrl('https://replica.readmepls.ru/api', '/api', { allowedOrigins: ['https://only.example.com'] })).toBe('/api');
  });

  it('validates safe navigation hrefs and blocks unsafe schemes/CRLF/userinfo', () => {
    expect(resolveSafeNavigationHref('/meetings-intake#/board', '/')).toBe('/meetings-intake#/board');
    expect(resolveSafeNavigationHref('https://replica.readmepls.ru/board', '/')).toBe('https://replica.readmepls.ru/board');
    expect(resolveSafeNavigationHref('#/board', '/', { allowHash: true })).toBe('#/board');
    expect(resolveSafeNavigationHref('#/board', '/')).toBe('/');

    expect(resolveSafeNavigationHref('/board', '/fallback', { allowRelative: false })).toBe('/fallback');
    expect(resolveSafeNavigationHref('https://replica.readmepls.ru/board', '/fallback', { allowHttps: false })).toBe('/fallback');
    expect(
      resolveSafeNavigationHref('https://other.example.com/board', '/fallback', { allowedOrigins: ['https://replica.readmepls.ru'] }),
    ).toBe('/fallback');
    expect(
      resolveSafeNavigationHref('https://replica.readmepls.ru/board', '/fallback', { allowedOrigins: ['https://replica.readmepls.ru'] }),
    ).toBe('https://replica.readmepls.ru/board');

    expect(resolveSafeNavigationHref('javascript:alert(1)', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('data:text/html,<script>', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('http://example.com', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('//evil.com/path', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('/\\evil.com', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('/ok\r\nHeader: 1', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('https://user@replica.readmepls.ru/x', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref(123, '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('   ', '/fallback')).toBe('/fallback');
    expect(resolveSafeNavigationHref('not a url', '/fallback')).toBe('/fallback');
  });
});

describe('@replica/ui/runtime — features', () => {
  it('parses primitives and BroJS feature objects { on, key, value }', () => {
    expect(parseBooleanFeatureValue(true)).toBe(true);
    expect(parseBooleanFeatureValue(false)).toBe(false);
    expect(parseBooleanFeatureValue(1)).toBe(true);
    expect(parseBooleanFeatureValue(0)).toBe(false);
    expect(parseBooleanFeatureValue(2)).toBeUndefined();
    expect(parseBooleanFeatureValue('yes')).toBe(true);
    expect(parseBooleanFeatureValue('ON')).toBe(true);
    expect(parseBooleanFeatureValue('1')).toBe(true);
    expect(parseBooleanFeatureValue('no')).toBe(false);
    expect(parseBooleanFeatureValue('off')).toBe(false);
    expect(parseBooleanFeatureValue('0')).toBe(false);
    expect(parseBooleanFeatureValue('maybe')).toBeUndefined();

    expect(parseBooleanFeatureValue({ on: true, key: 'aiParse', value: 'true' })).toBe(true);
    expect(parseBooleanFeatureValue({ on: true, key: 'aiParse', value: 'false' })).toBe(false);
    expect(parseBooleanFeatureValue({ on: false, key: 'aiParse', value: 'true' })).toBe(false);
    expect(parseBooleanFeatureValue({ on: true, key: 'aiParse' })).toBe(true);
    expect(parseBooleanFeatureValue({ on: true, value: '' })).toBe(true);
    expect(parseBooleanFeatureValue({ key: 'aiParse' })).toBeUndefined();
    expect(parseBooleanFeatureValue(null)).toBeUndefined();
    expect(parseBooleanFeatureValue(['true'])).toBeUndefined();
  });

  it('reads feature flags from plain maps, virtual modules, and nested global bags safely', () => {
    expect(readFeatureFlag({ aiParse: true }, 'aiParse')).toBe(true);
    expect(readFeatureFlag({ aiParse: true }, 'toString')).toBeUndefined();
    expect(readFeatureFlag(null, 'aiParse')).toBeUndefined();

    const vm = {
      getFeatureValue: (app: string, key: string) => {
        if (app === 'throw-app') throw new Error('boom');
        return app === 'meetings-protocol' && key === 'aiParse' ? { on: true, value: '1' } : undefined;
      },
      getFeatures: (app: string) => (app === 'meetings-intake' ? { agenda: { on: false } } : undefined),
    };
    expect(readFeatureFlag(vm, 'aiParse', ['throw-app', 'meetings-protocol'])).toEqual({ on: true, value: '1' });
    expect(readFeatureFlag(vm, 'agenda', ['meetings-protocol', 'meetings-intake'])).toEqual({ on: false });

    const globalBag = { features: { 'meetings-board': { trackerCopy: 'off' } } };
    expect(readFeatureFlag(globalBag, 'trackerCopy', 'meetings-board')).toBe('off');
  });

  it('resolves boolean features with ff_<key> query overrides, raw value, and fallback', () => {
    expect(resolveBooleanFeature('aiParse', true, '?ff_aiParse=0', true)).toBe(false);
    expect(resolveBooleanFeature('aiParse', false, 'ff_aiParse=yes', false)).toBe(true);
    expect(resolveBooleanFeature('aiParse', { on: true, value: 'false' }, '?ff_aiParse=invalid', true)).toBe(false);
    expect(resolveBooleanFeature('aiParse', undefined, '', false)).toBe(false);
    expect(resolveBooleanFeature('aiParse', undefined)).toBe(true);
  });
});

describe('@replica/ui/runtime — brojsLoader & requestId', () => {
  afterEach(() => {
    delete (window as Window & { System?: unknown }).System;
    jest.useRealTimers();
  });

  it('loads and unwraps virtual module from window.System or custom importer', async () => {
    const vm = { getConfigValue: (k: string) => `val:${k}` };
    (window as Window & { System?: { import: (u: string) => Promise<unknown> } }).System = {
      import: jest.fn(async () => ({ default: vm })),
    };

    const loaded = await loadBrojsVirtualModule();
    expect(loaded).toBe(vm);

    const direct = await loadBrojsVirtualModule(FIRE_VIRTUAL_MODULE_URL, 0, {
      importer: async () => vm,
    });
    expect(direct).toBe(vm);
  });

  it('returns undefined gracefully when loader is absent, rejects, throws, or times out', async () => {
    expect(await loadBrojsVirtualModule()).toBeUndefined();

    expect(
      await loadBrojsVirtualModule(FIRE_VIRTUAL_MODULE_URL, 1000, {
        importer: async () => {
          throw new Error('network down');
        },
      }),
    ).toBeUndefined();

    expect(
      await loadBrojsVirtualModule(FIRE_VIRTUAL_MODULE_URL, 1000, {
        importer: () => {
          throw new Error('sync boom');
        },
      }),
    ).toBeUndefined();

    jest.useFakeTimers();
    const pending = loadBrojsVirtualModule(FIRE_VIRTUAL_MODULE_URL, 250, {
      importer: () => new Promise(() => {}),
    });
    jest.advanceTimersByTime(300);
    await expect(pending).resolves.toBeUndefined();
  });

  it('creates request IDs using crypto.randomUUID with fallback', () => {
    const id1 = createRequestId();
    expect(typeof id1).toBe('string');
    expect(id1.length).toBeGreaterThan(6);

    const origCrypto = globalThis.crypto;
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true });
    try {
      const fallbackId = createRequestId();
      expect(fallbackId).toMatch(/^r-[a-z0-9]+-[a-z0-9]+$/);
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: origCrypto, configurable: true });
    }
  });
});

describe('@replica/ui/runtime — sync scope', () => {
  it('builds normalized cross-tab scopes and rejects missing or mismatched scopes', () => {
    expect(SESSION_TOKEN_KEY).toBe('replica.session.token.v1');
    expect(SYNC_CHANNEL_NAME).toBe('replica-sync-v1');
    expect(TRUSTED_API_ORIGIN).toBe('https://replica.readmepls.ru');
    expect(normalizeSyncApiBase('https://replica.readmepls.ru/api///')).toBe('https://replica.readmepls.ru/api');
    expect(normalizeSyncApiBase('   ')).toBe('/api');

    const scopeA = createSyncScope('team', 'https://replica.readmepls.ru/api/', 'team-a');
    const scopeB = createSyncScope('team', 'https://replica.readmepls.ru/api', 'team-b');
    const sandbox = createSyncScope('sandbox', '/api', null);
    expect(scopeA).toBe('team:https://replica.readmepls.ru/api:team-a');
    expect(sandbox).toBe('sandbox:/api:anon');

    expect(isMatchingSyncScope(scopeA, scopeA)).toBe(true);
    expect(isMatchingSyncScope(scopeB, scopeA)).toBe(false);
    expect(isMatchingSyncScope(undefined, scopeA)).toBe(false);
    expect(isMatchingSyncScope('', scopeA)).toBe(false);
  });
});

describe('createMfeThemePalette', () => {
  it('applies color, radius, and font overrides across both flat and nested fields without dropping base tokens', () => {
    const custom = createMfeThemePalette({
      colors: { bg: '#f6f7f1', lane: '#eef2ea' },
      radii: { card: '16px' },
      fonts: { sans: 'Custom Sans', serif: 'Custom Serif' },
    });
    expect(custom.bg).toBe('#f6f7f1');
    expect(custom.colors.bg).toBe('#f6f7f1');
    expect(custom.colors.lane).toBe('#eef2ea');
    expect(custom.pine).toBe(tokens.color.pine);
    expect(custom.radii.card).toBe('16px');
    expect(custom.radii.md).toBe(tokens.radius.md);
    expect(custom.fontFamily).toBe('Custom Sans');
    expect(custom.serifFamily).toBe('Custom Serif');
  });
});
