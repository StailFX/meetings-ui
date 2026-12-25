/** @jest-environment node */
import { ApiError, createApiClient, type ApiErrorKind } from '../src/api';

type Handler = (url: string, init: RequestInit) => Promise<Response>;

function res(status: number, body: string, headers: Record<string, string> = {}): Response {
  return new Response(status === 204 ? null : body, { status, headers });
}
const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  res(status, JSON.stringify(body), { 'content-type': 'application/json', ...headers });

function client(handler: Handler, extra: Partial<Parameters<typeof createApiClient>[0]> = {}) {
  const fetchMock = jest.fn((url: string, init: RequestInit) => handler(url, init));
  const api = createApiClient({ baseUrl: 'https://api.example.test/api/', fetch: fetchMock as unknown as typeof fetch, ...extra });
  return { api, fetchMock };
}

/** fetch, который уважает signal (как настоящий). */
const hanging: Handler = (_url, init) =>
  new Promise((_resolve, reject) => {
    init.signal?.addEventListener('abort', () => reject(init.signal!.reason ?? new DOMException('Aborted', 'AbortError')));
  });

async function failure(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(ApiError);
    return e as ApiError;
  }
  throw new Error('ожидалась ошибка');
}

function expectSafe(e: ApiError) {
  expect(e.userMessage).not.toMatch(/https?:|HTTP|\d{3}\b|Traceback|Error/);
}

beforeEach(() => {
  jest.spyOn(console, 'debug').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('createApiClient: успех', () => {
  it('GET: URL, заголовки, credentials, parse', async () => {
    const { api, fetchMock } = client(async () => json(200, { items: [1] }), { getSessionToken: () => 'tok' });
    const data = await api.get('/tasks?x=1', { parse: (v) => (v as { items: number[] }).items });
    expect(data).toEqual([1]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example.test/api/tasks?x=1');
    expect(init.method).toBe('GET');
    expect((init.headers as Record<string, string>)['X-Replica-Session']).toBe('tok');
    expect(init.credentials).toBe('include');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('POST: JSON-тело, requestId в X-Request-Id, 204 → undefined', async () => {
    const { api, fetchMock } = client(async () => res(204, ''));
    const out = await api.post('runs', { a: 1 }, { requestId: 'r-1' });
    expect(out).toBeUndefined();
    const init = fetchMock.mock.calls[0][1];
    expect(init.body).toBe('{"a":1}');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    expect((init.headers as Record<string, string>)['X-Request-Id']).toBe('r-1');
  });

  it('сохраняет пользовательский Content-Type и не сериализует FormData/string/URLSearchParams', async () => {
    const { api, fetchMock } = client(async () => json(200, { ok: true }));

    const fd = new FormData();
    fd.append('file', 'data');
    await api.post('/upload', fd);
    const fdInit = fetchMock.mock.calls[0][1];
    expect(fdInit.body).toBe(fd);
    expect((fdInit.headers as Record<string, string>)['Content-Type']).toBeUndefined();

    await api.post('/raw', 'plain-text', { headers: { 'content-type': 'text/plain' } });
    const rawInit = fetchMock.mock.calls[1][1];
    expect(rawInit.body).toBe('plain-text');
    expect((rawInit.headers as Record<string, string>)['content-type']).toBe('text/plain');
    expect((rawInit.headers as Record<string, string>)['Content-Type']).toBeUndefined();

    const params = new URLSearchParams({ a: '1' });
    await api.post('/form', params);
    const paramsInit = fetchMock.mock.calls[2][1];
    expect(paramsInit.body).toBe(params);
    expect((paramsInit.headers as Record<string, string>)['Content-Type']).toBeUndefined();

    await api.patch('/patch', { x: 1 }, { headers: { 'content-type': 'application/merge-patch+json' } });
    const patchInit = fetchMock.mock.calls[3][1];
    expect(patchInit.body).toBe('{"x":1}');
    expect((patchInit.headers as Record<string, string>)['content-type']).toBe('application/merge-patch+json');
    expect((patchInit.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });
});

describe('createApiClient: каждый kind', () => {
  it('TypeError → network', async () => {
    const { api } = client(async () => {
      throw new TypeError('Failed to fetch https://secret.host');
    });
    const e = await failure(api.get('/x'));
    expect(e.kind).toBe<ApiErrorKind>('network');
    expect(e.status).toBe(0);
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('Нет связи с сервером. Проверьте подключение и повторите.');
  });

  it('timeout: AbortSignal.timeout → timeout, чтение 15 с по умолчанию можно переопределить', async () => {
    const { api } = client(hanging);
    const e = await failure(api.get('/slow', { timeoutMs: 20 }));
    expect(e.kind).toBe('timeout');
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('Сервер не ответил вовремя. Повторите попытку.');
  });

  it('write-таймаут применяется к мутациям, read-таймаут — к чтению', async () => {
    const timeoutSpy = jest.spyOn(AbortSignal, 'timeout');
    const { api } = client(hanging, { timeoutMs: { read: 10, write: 60 } });
    const readErr = await failure(api.get('/a'));
    const writeErr = await failure(api.post('/b', {}));
    expect(readErr.kind).toBe('timeout');
    expect(writeErr.kind).toBe('timeout');
    expect(timeoutSpy).toHaveBeenNthCalledWith(1, 10);
    expect(timeoutSpy).toHaveBeenNthCalledWith(2, 60);
  });

  it('fallback timeoutSignal и anySignal очищают таймеры и слушатели после завершения запроса', async () => {
    const origTimeout = Object.getOwnPropertyDescriptor(AbortSignal, 'timeout');
    const origAny = Object.getOwnPropertyDescriptor(AbortSignal, 'any');
    const clearSpy = jest.spyOn(globalThis, 'clearTimeout');
    Object.defineProperty(AbortSignal, 'timeout', { configurable: true, value: undefined });
    Object.defineProperty(AbortSignal, 'any', { configurable: true, value: undefined });
    try {
      const controller = new AbortController();
      const addSpy = jest.spyOn(controller.signal, 'addEventListener');
      const removeSpy = jest.spyOn(controller.signal, 'removeEventListener');
      const { api } = client(async () => json(200, { ok: true }));
      await expect(api.get('/fast', { signal: controller.signal, timeoutMs: 60000 })).resolves.toEqual({ ok: true });
      expect(clearSpy).toHaveBeenCalledTimes(1);
      expect(addSpy).toHaveBeenCalledWith('abort', expect.any(Function), { once: true });
      expect(removeSpy).toHaveBeenCalledWith('abort', addSpy.mock.calls[0][1]);
    } finally {
      if (origTimeout) Object.defineProperty(AbortSignal, 'timeout', origTimeout);
      if (origAny) Object.defineProperty(AbortSignal, 'any', origAny);
    }
  });

  it('abort вызывающим → aborted (не timeout)', async () => {
    const { api } = client(hanging);
    const c = new AbortController();
    const p = api.get('/x', { signal: c.signal });
    c.abort();
    const e = await failure(p);
    expect(e.kind).toBe('aborted');
    expect(e.retryable).toBe(false);
  });

  it('401 → unauthorized + onUnauthorized', async () => {
    const onUnauthorized = jest.fn();
    const { api } = client(async () => json(401, { detail: 'Not authenticated' }), { onUnauthorized });
    const e = await failure(api.get('/me'));
    expect(e.kind).toBe('unauthorized');
    expect(e.userMessage).toBe('Сеанс завершён. Войдите снова.');
    expect(onUnauthorized).toHaveBeenCalledWith(e);
  });

  it('401 + legacyAnonymousSession: пересоздаёт сессию и повторяет один раз', async () => {
    let n = 0;
    const renew = jest.fn(async () => undefined);
    const onUnauthorized = jest.fn();
    const { api, fetchMock } = client(async () => (++n === 1 ? json(401, {}) : json(200, { ok: true })), {
      legacyAnonymousSession: true,
      renewAnonymousSession: renew,
      onUnauthorized,
    });
    await expect(api.get('/x')).resolves.toEqual({ ok: true });
    expect(renew).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('401 без legacy не пересоздаёт сессию', async () => {
    const renew = jest.fn();
    const { api, fetchMock } = client(async () => json(401, {}), { renewAnonymousSession: renew });
    await failure(api.get('/x'));
    expect(renew).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('параллельные 401 дедуплицируют renewAnonymousSession, сбрасывают lock после сбоя и преобразуют его ошибки через toApiError', async () => {
    let renewed = false;
    let bothFetchedResolve!: () => void;
    const bothFetched = new Promise<void>((r) => {
      bothFetchedResolve = r;
    });
    let renewStartedResolve!: () => void;
    const renewStarted = new Promise<void>((r) => {
      renewStartedResolve = r;
    });
    let initialFetchCount = 0;
    let resolveRenew!: () => void;
    const renew = jest.fn(() => {
      renewStartedResolve();
      return new Promise<void>((r) => {
        resolveRenew = () => {
          renewed = true;
          r();
        };
      });
    });
    const { api, fetchMock } = client(
      async (url) => {
        if (!renewed && ++initialFetchCount === 2) bothFetchedResolve();
        return renewed ? json(200, { url }) : json(401, {});
      },
      {
        legacyAnonymousSession: true,
        renewAnonymousSession: renew,
      },
    );
    const p1 = api.get('/a');
    const p2 = api.get('/b');
    await Promise.all([bothFetched, renewStarted]);
    expect(renew).toHaveBeenCalledTimes(1);
    resolveRenew();
    await expect(Promise.all([p1, p2])).resolves.toEqual([
      { url: 'https://api.example.test/api/a' },
      { url: 'https://api.example.test/api/b' },
    ]);
    expect(renew).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(4);

    let renewAttempt = 0;
    const flakyRenew = jest.fn(async () => {
      renewAttempt += 1;
      if (renewAttempt === 1) throw new TypeError('network down');
    });
    let recoverCall = 0;
    const recovering = client(
      async () => (++recoverCall === 1 ? json(401, {}) : recoverCall === 2 ? json(401, {}) : json(200, { ok: true })),
      {
        legacyAnonymousSession: true,
        renewAnonymousSession: flakyRenew,
      },
    );
    const err = await failure(recovering.api.get('/c'));
    expect(err.kind).toBe('network');
    // Failed renewal must clear renewInFlight so the next 401 retries renewal cleanly.
    await expect(recovering.api.get('/d')).resolves.toEqual({ ok: true });
    expect(flakyRenew).toHaveBeenCalledTimes(2);
  });

  it('403 → forbidden, русский detail сервера используется', async () => {
    const { api } = client(async () => json(403, { detail: 'Только владелец может менять роли.', code: 'forbidden_role' }));
    const e = await failure(api.post('/members', {}));
    expect(e.kind).toBe('forbidden');
    expect(e.code).toBe('forbidden_role');
    expect(e.userMessage).toBe('Только владелец может менять роли.');
  });

  it('404: небезопасный detail с URL отклоняется, а FastAPI "Not Found" и чистый русский detail проходят', async () => {
    const unsafe = client(async () => json(404, { detail: 'См. https://host/api/x' }));
    const eUnsafe = await failure(unsafe.api.get('/x'));
    expect(eUnsafe.kind).toBe('not_found');
    expect(eUnsafe.userMessage).toBe('Не найдено. Возможно, запись удалили.');
    expectSafe(eUnsafe);

    const fastapi = client(async () => json(404, { detail: 'Not Found' }));
    const eFastapi = await failure(fastapi.api.get('/x'));
    expect(eFastapi.kind).toBe('not_found');
    expect(eFastapi.userMessage).toBe('Not Found');
    expectSafe(eFastapi);

    const ru = client(async () => json(404, { detail: 'Встреча не найдена.' }));
    const eRu = await failure(ru.api.get('/x'));
    expect(eRu.kind).toBe('not_found');
    expect(eRu.userMessage).toBe('Встреча не найдена.');
    expectSafe(eRu);
  });

  it('409 → conflict', async () => {
    const { api } = client(async () => json(409, { detail: 'Вопрос уже закрыт.' }));
    const e = await failure(api.post('/q', {}));
    expect(e.kind).toBe('conflict');
    expect(e.status).toBe(409);
    expect(e.retryable).toBe(false);
    expect(e.userMessage).toBe('Вопрос уже закрыт.');
  });

  it('409 без detail → текст по умолчанию', async () => {
    const { api } = client(async () => json(409, {}));
    expect((await failure(api.post('/q', {}))).userMessage).toBe('Данные изменились в другой вкладке. Загрузили актуальную версию.');
  });

  it('422 с fields → validation', async () => {
    const { api } = client(async () =>
      json(422, {
        detail: 'Проверьте поля.',
        code: 'validation',
        fields: { meetingDate: 'Укажите дату ГГГГ-ММ-ДД', timezone: 'Неизвестный часовой пояс', bad: 42 },
      }),
    );
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('validation');
    expect(e.fields).toEqual({ meetingDate: 'Укажите дату ГГГГ-ММ-ДД', timezone: 'Неизвестный часовой пояс' });
    expect(e.userMessage).toBe('Проверьте поля.');
  });

  it('422 pydantic-массив в detail → текст по умолчанию', async () => {
    const { api } = client(async () => json(422, { detail: [{ loc: ['body', 'x'], msg: 'field required', input: 'ТРАНСКРИПТ' }] }));
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('validation');
    expect(e.userMessage).toBe('Проверьте выделенные поля.');
    expect(e.userMessage).not.toContain('ТРАНСКРИПТ');
  });

  it('429 с Retry-After → rate_limited, retryAfter в секундах', async () => {
    const { api } = client(async () => json(429, {}, { 'Retry-After': '30' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('rate_limited');
    expect(e.retryAfter).toBe(30);
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('Слишком много запросов. Повторите через 30 с.');
  });

  it('429 с retryAfter в теле и русским detail', async () => {
    const { api } = client(async () => json(429, { detail: 'Лимит живых разборов исчерпан', retryAfter: 120, code: 'live_quota_exceeded' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.retryAfter).toBe(120);
    expect(e.code).toBe('live_quota_exceeded');
    expect(e.userMessage).toBe('Лимит живых разборов исчерпан. Повторите через 2 мин.');
  });

  it('425 → rate_limited с detail сервера', async () => {
    const { api } = client(async () => json(425, { detail: 'Этот разбор уже выполняется.' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('Этот разбор уже выполняется.');
  });

  it('503 provider_timeout → provider', async () => {
    const { api } = client(async () => json(503, { detail: 'GigaChat: HTTP 504 (chat).', code: 'provider_timeout' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('provider');
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('GigaChat не ответил вовремя — попробуйте ещё раз или выберите ручной разбор.');
    expectSafe(e);
  });

  it('429 provider_quota → provider со сроком', async () => {
    const { api } = client(async () => json(429, { code: 'provider_quota' }, { 'Retry-After': '45' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('provider');
    expect(e.userMessage).toBe('Лимит GigaChat исчерпан. Повторите через 45 с или выберите ручной разбор.');
  });

  it('503 без code → server, retryable', async () => {
    const { api } = client(async () => json(503, { detail: 'Для живого разбора укажите GIGACHAT_CREDENTIALS' }));
    const e = await failure(api.get('/x'));
    expect(e.kind).toBe('server');
    expect(e.retryable).toBe(true);
    expect(e.userMessage).toBe('Сервис временно недоступен. Повторите позже.');
  });

  it('500 text/plain → server, тело не попадает в текст', async () => {
    const { api } = client(async () => res(500, 'Internal Server Error\nTraceback (most recent call last)', { 'content-type': 'text/plain' }));
    const e = await failure(api.get('/x'));
    expect(e.kind).toBe('server');
    expect(e.status).toBe(500);
    expect(e.retryable).toBe(false);
    expectSafe(e);
  });

  it('504 HTML от прокси → server, retryable', async () => {
    const { api } = client(async () => res(504, '<html><body>Gateway Timeout</body></html>', { 'content-type': 'text/html' }));
    const e = await failure(api.post('/runs', {}));
    expect(e.kind).toBe('server');
    expect(e.retryable).toBe(true);
  });

  it('невалидный JSON в 200 → bad_response', async () => {
    const { api } = client(async () => res(200, '{"items": [', { 'content-type': 'application/json' }));
    const e = await failure(api.get('/x'));
    expect(e.kind).toBe('bad_response');
    expect(e.userMessage).toBe('Сервис временно недоступен. Повторите позже.');
  });

  it('HTML вместо JSON в 200 (неверный /api) → bad_response', async () => {
    const { api } = client(async () => res(200, '<!doctype html><html></html>', { 'content-type': 'text/html' }));
    expect((await failure(api.get('/x'))).kind).toBe('bad_response');
  });

  it('parse бросает → bad_response', async () => {
    const { api } = client(async () => json(200, { wrong: true }));
    const e = await failure(
      api.get('/x', {
        parse: () => {
          throw new Error('not a task');
        },
      }),
    );
    expect(e.kind).toBe('bad_response');
  });

  it('по умолчанию не шумит в console.debug, а при debug: true логирует только метод, путь без query, статус и code', async () => {
    const debug = console.debug as jest.Mock;
    const silent = client(async () => json(422, { detail: 'секретный транскрипт', code: 'validation' }));
    await failure(silent.api.post('/runs?token=abc', { transcript: 'секретный транскрипт' }));
    expect(debug).not.toHaveBeenCalled();

    const verbose = client(async () => json(422, { detail: 'секретный транскрипт', code: 'validation' }), { debug: true });
    await failure(verbose.api.post('/runs?token=abc', { transcript: 'секретный транскрипт' }));
    const logged = debug.mock.calls.flat().join(' ');
    expect(logged).toContain('POST /runs → 422 (validation)');
    expect(logged).not.toContain('секретный');
    expect(logged).not.toContain('token=abc');
    expect(console.error).not.toHaveBeenCalled();
  });
});
