export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation'
  | 'rate_limited'
  | 'provider'
  | 'server'
  | 'bad_response';

/** Тексты по умолчанию: всегда по-русски, без URL, HTTP-кодов и стектрейсов. */
export const DEFAULT_ERROR_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Нет связи с сервером. Проверьте подключение и повторите.',
  timeout: 'Сервер не ответил вовремя. Повторите попытку.',
  aborted: 'Запрос отменён.',
  unauthorized: 'Сеанс завершён. Войдите снова.',
  forbidden: 'Недостаточно прав для этого действия.',
  not_found: 'Не найдено. Возможно, запись удалили.',
  conflict: 'Данные изменились в другой вкладке. Загрузили актуальную версию.',
  validation: 'Проверьте выделенные поля.',
  rate_limited: 'Слишком много запросов. Повторите позже.',
  provider: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
  server: 'Сервис временно недоступен. Повторите позже.',
  bad_response: 'Сервис временно недоступен. Повторите позже.',
};

/** Тексты для кодов провайдера (ProviderError на сервере). */
export const PROVIDER_MESSAGES: Record<string, string> = {
  provider_timeout: 'GigaChat не ответил вовремя — попробуйте ещё раз или выберите ручной разбор.',
  provider_quota: 'Лимит GigaChat исчерпан. Повторите позже или выберите ручной разбор.',
  provider_auth: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
  provider_bad_output: 'Модель вернула некорректный результат — повторите или разберите вручную.',
  provider_unavailable: 'GigaChat сейчас недоступен. Повторите или выберите ручной разбор.',
};

export function formatSeconds(s: number): string {
  if (s < 60) return `${Math.ceil(s)} с`;
  return `${Math.ceil(s / 60)} мин`;
}

export function defaultMessage(kind: ApiErrorKind, code?: string, retryAfter?: number): string {
  if (code && PROVIDER_MESSAGES[code]) {
    if (code === 'provider_quota' && retryAfter) {
      return `Лимит GigaChat исчерпан. Повторите через ${formatSeconds(retryAfter)} или выберите ручной разбор.`;
    }
    return PROVIDER_MESSAGES[code];
  }
  if (kind === 'rate_limited' && retryAfter) {
    return `Слишком много запросов. Повторите через ${formatSeconds(retryAfter)}.`;
  }
  return DEFAULT_ERROR_MESSAGES[kind];
}

export function isRetryableKind(kind: ApiErrorKind, status: number, code?: string): boolean {
  if (kind === 'network' || kind === 'timeout' || kind === 'provider' || kind === 'rate_limited') return true;
  if (code?.startsWith('provider_')) return true;
  return status === 425 || status === 429 || status === 502 || status === 503 || status === 504;
}

export function kindForStatus(status: number, code?: string): ApiErrorKind {
  if (code?.startsWith('provider_')) return 'provider';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404 || status === 410) return 'not_found';
  if (status === 409) return 'conflict';
  if (status === 400 || status === 422) return 'validation';
  if (status === 425 || status === 429) return 'rate_limited';
  return 'server';
}
