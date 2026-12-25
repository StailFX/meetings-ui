export {
  BROJS_HOSTS,
  FIRE_VIRTUAL_MODULE_URL,
  BROJS_VIRTUAL_MODULE_URL,
  isBrojsHost,
  unwrapVirtualModule,
} from './hosts';
export type { HostLocationLike, BrojsVirtualModule } from './hosts';

export { DEFAULT_TRUSTED_API_ORIGINS, resolveSafeApiBaseUrl } from './apiUrl';
export type { SafeApiBaseUrlOptions } from './apiUrl';
export { resolveSafeNavigationHref } from './navigationHref';
export type { SafeNavigationHrefOptions } from './navigationHref';

export {
  parseBooleanFeatureValue,
  readFeatureFlag,
  resolveBooleanFeature,
} from './features';
export type { BrojsFeatureEntry, FeatureBag } from './features';

export { loadBrojsVirtualModule, createRequestId } from './brojsLoader';
export type { BrojsSystemLoader, LoadBrojsVirtualModuleOptions } from './brojsLoader';

export {
  SESSION_TOKEN_KEY,
  SYNC_CHANNEL_NAME,
  TRUSTED_API_ORIGIN,
  normalizeSyncApiBase,
  createSyncScope,
  isMatchingSyncScope,
} from './sync';
export type { SyncMode } from './sync';
