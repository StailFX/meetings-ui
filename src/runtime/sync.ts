/** Общие ключи сессии и протокол скоупирования кросс-вкладочной синхронизации. */
export const SESSION_TOKEN_KEY = 'replica.session.token.v1';
export const SYNC_CHANNEL_NAME = 'replica-sync-v1';
export const TRUSTED_API_ORIGIN = 'https://replica.readmepls.ru';

export type SyncMode = 'team' | 'sandbox' | 'stand';

export function normalizeSyncApiBase(apiBaseUrl: string): string {
  return apiBaseUrl.trim().replace(/\/+$/, '') || '/api';
}

export function createSyncScope(mode: SyncMode, apiBaseUrl: string, teamId?: string | null): string {
  const normalizedBase = normalizeSyncApiBase(apiBaseUrl);
  const teamPart = typeof teamId === 'string' && teamId.trim() ? teamId.trim() : 'anon';
  return `${mode}:${normalizedBase}:${teamPart}`;
}

export function isMatchingSyncScope(messageScope: unknown, expectedScope: string): boolean {
  return typeof messageScope === 'string' && messageScope.length > 0 && messageScope === expectedScope;
}
