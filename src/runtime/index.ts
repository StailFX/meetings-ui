export {
  BROJS_HOSTS,
  FIRE_VIRTUAL_MODULE_URL,
  BROJS_VIRTUAL_MODULE_URL,
  isBrojsHost,
  unwrapVirtualModule,
} from './hosts';
export type { HostLocationLike, BrojsVirtualModule } from './hosts';

export {
  DEFAULT_TRUSTED_API_ORIGINS,
  resolveSafeApiBaseUrl,
  resolveSafeNavigationHref,
} from './urls';
export type { SafeApiBaseUrlOptions, SafeNavigationHrefOptions } from './urls';

export {
  parseBooleanFeatureValue,
  readFeatureFlag,
  resolveBooleanFeature,
} from './features';
export type { BrojsFeatureEntry, FeatureBag } from './features';

export { loadBrojsVirtualModule, createRequestId } from './brojsLoader';
export type { BrojsSystemLoader, LoadBrojsVirtualModuleOptions } from './brojsLoader';
