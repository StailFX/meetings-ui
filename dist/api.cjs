"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const jsxRuntime = require("@emotion/react/jsx-runtime");
const react = require("react");
const Skeleton = require("./Skeleton-DIgsjOd0.cjs");
const react$1 = require("@emotion/react");
const brojsLoader = require("./brojsLoader-C_W--OB2.cjs");
const DEFAULT_ERROR_MESSAGES = {
  network: "Нет связи с сервером. Проверьте подключение и повторите.",
  timeout: "Сервер не ответил вовремя. Повторите попытку.",
  aborted: "Запрос отменён.",
  unauthorized: "Сеанс завершён. Войдите снова.",
  forbidden: "Недостаточно прав для этого действия.",
  not_found: "Не найдено. Возможно, запись удалили.",
  conflict: "Данные изменились в другой вкладке. Загрузили актуальную версию.",
  validation: "Проверьте выделенные поля.",
  rate_limited: "Слишком много запросов. Повторите позже.",
  provider: "GigaChat сейчас недоступен. Повторите или выберите ручной разбор.",
  server: "Сервис временно недоступен. Повторите позже.",
  bad_response: "Сервис временно недоступен. Повторите позже."
};
const PROVIDER_MESSAGES = {
  provider_timeout: "GigaChat не ответил вовремя — попробуйте ещё раз или выберите ручной разбор.",
  provider_quota: "Лимит GigaChat исчерпан. Повторите позже или выберите ручной разбор.",
  provider_auth: "GigaChat сейчас недоступен. Повторите или выберите ручной разбор.",
  provider_bad_output: "Модель вернула некорректный результат — повторите или разберите вручную.",
  provider_unavailable: "GigaChat сейчас недоступен. Повторите или выберите ручной разбор."
};
function formatSeconds(s) {
  if (s < 60) return `${Math.ceil(s)} с`;
  return `${Math.ceil(s / 60)} мин`;
}
function defaultMessage(kind, code, retryAfter) {
  if (code && PROVIDER_MESSAGES[code]) {
    if (code === "provider_quota" && retryAfter) {
      return `Лимит GigaChat исчерпан. Повторите через ${formatSeconds(retryAfter)} или выберите ручной разбор.`;
    }
    return PROVIDER_MESSAGES[code];
  }
  if (kind === "rate_limited" && retryAfter) {
    return `Слишком много запросов. Повторите через ${formatSeconds(retryAfter)}.`;
  }
  return DEFAULT_ERROR_MESSAGES[kind];
}
function isRetryableKind(kind, status, code) {
  if (kind === "network" || kind === "timeout" || kind === "provider" || kind === "rate_limited") return true;
  if (code?.startsWith("provider_")) return true;
  return status === 425 || status === 429 || status === 502 || status === 503 || status === 504;
}
function kindForStatus(status, code) {
  if (code?.startsWith("provider_")) return "provider";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404 || status === 410) return "not_found";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "validation";
  if (status === 425 || status === 429) return "rate_limited";
  return "server";
}
class ApiError extends Error {
  kind;
  /** 0 для network/timeout/aborted. */
  status;
  code;
  fields;
  /** Секунды до повтора (Retry-After / retryAfter). */
  retryAfter;
  retryable;
  /** Всегда русский текст, безопасный для показа. */
  userMessage;
  constructor(init) {
    const userMessage = init.userMessage ?? defaultMessage(init.kind, init.code, init.retryAfter);
    super(init.debug ?? userMessage);
    this.name = "ApiError";
    this.kind = init.kind;
    this.status = init.status ?? 0;
    this.code = init.code;
    this.fields = init.fields;
    this.retryAfter = init.retryAfter;
    this.retryable = init.retryable ?? isRetryableKind(init.kind, init.status ?? 0, init.code);
    this.userMessage = userMessage;
    if (init.cause !== void 0) this.cause = init.cause;
  }
}
function isApiError(e) {
  return e instanceof ApiError;
}
const UNSAFE_DETAIL = /https?:|traceback|\bat\s+\S+\s*\(|File "|Exception|Error:|<\/?[a-z]/i;
function safeDetail(detail) {
  if (typeof detail !== "string") return void 0;
  const s = detail.trim();
  if (!s || s.length > 300 || UNSAFE_DETAIL.test(s)) return void 0;
  return s;
}
function parseRetryAfter(header, now = Date.now()) {
  if (!header) return void 0;
  const n = Number(header);
  if (Number.isFinite(n) && n >= 0) return n;
  const at = Date.parse(header);
  if (Number.isNaN(at)) return void 0;
  return Math.max(0, Math.round((at - now) / 1e3));
}
function normalizeFields(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void 0;
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const text = safeDetail(v);
    if (text) out[k] = text;
  }
  return Object.keys(out).length ? out : void 0;
}
function errorFromResponse(status, body, retryAfterHeader) {
  const obj = body && typeof body === "object" && !Array.isArray(body) ? body : void 0;
  const code = typeof obj?.code === "string" ? obj.code : void 0;
  const kind = kindForStatus(status, code);
  const bodyRetry = typeof obj?.retryAfter === "number" && obj.retryAfter >= 0 ? obj.retryAfter : void 0;
  const retryAfter = parseRetryAfter(retryAfterHeader) ?? bodyRetry;
  const fields = kind === "validation" ? normalizeFields(obj?.fields) : void 0;
  const detail = status >= 400 && status < 500 && kind !== "provider" && kind !== "unauthorized" ? safeDetail(obj?.detail) : void 0;
  let userMessage = detail;
  if (kind === "rate_limited" && retryAfter && detail && !/\d/.test(detail)) {
    userMessage = `${detail.replace(/\.$/, "")}. Повторите через ${formatSeconds(retryAfter)}.`;
  }
  return new ApiError({
    kind,
    status,
    code,
    fields,
    retryAfter,
    userMessage,
    debug: `HTTP ${status}${code ? ` ${code}` : ""}`
  });
}
function toApiError(e) {
  if (e instanceof ApiError) return e;
  const name = e?.name;
  if (name === "TimeoutError") return new ApiError({ kind: "timeout", cause: e });
  if (name === "AbortError") return new ApiError({ kind: "aborted", cause: e });
  if (e instanceof TypeError) return new ApiError({ kind: "network", cause: e, debug: "network error" });
  return new ApiError({ kind: "server", cause: e, debug: "unexpected error" });
}
function userMessageOf(e) {
  return toApiError(e).userMessage;
}
function hasHeader(headers, name) {
  const target = name.toLowerCase();
  return Object.keys(headers).some((k) => k.toLowerCase() === target);
}
function isRawBody(body) {
  if (typeof body === "string") return true;
  if (typeof FormData !== "undefined" && body instanceof FormData) return true;
  if (typeof Blob !== "undefined" && body instanceof Blob) return true;
  if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) return true;
  if (typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer) return true;
  if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(body)) return true;
  return false;
}
function resolveCredentials(baseUrl) {
  if (typeof window === "undefined" || !window.location) return "include";
  try {
    return new URL(baseUrl, window.location.href).origin === window.location.origin ? "same-origin" : "include";
  } catch {
    return "include";
  }
}
function joinUrl(base, path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
async function readBody(res) {
  const text = await res.text();
  if (!text) return { empty: true };
  const type = res.headers.get("content-type") ?? "";
  const looksJson = type.includes("json") || /^[\s]*[[{"]/.test(text);
  if (!looksJson) return { empty: false, jsonError: true };
  try {
    return { json: JSON.parse(text), empty: false };
  } catch {
    return { jsonError: true, empty: false };
  }
}
function logDebug(method, path, status, code) {
  if (typeof console !== "undefined" && typeof console.debug === "function") {
    const p = path.split("?")[0];
    console.debug(`[replica/api] ${method} ${p} → ${status}${code ? ` (${code})` : ""}`);
  }
}
function preparePayload(headers, body) {
  if (body === void 0) return void 0;
  if (isRawBody(body)) return body;
  if (!hasHeader(headers, "content-type")) headers["Content-Type"] = "application/json";
  return JSON.stringify(body);
}
function makeDomError(message, name) {
  try {
    return new DOMException(message, name);
  } catch {
    const e = new Error(message);
    e.name = name;
    return e;
  }
}
function timeoutSignal(ms) {
  const S = AbortSignal;
  if (typeof S.timeout === "function") {
    return { signal: S.timeout(ms), cleanup: () => void 0 };
  }
  const c = new AbortController();
  const id = setTimeout(() => c.abort(makeDomError("The operation timed out.", "TimeoutError")), ms);
  return {
    signal: c.signal,
    cleanup: () => clearTimeout(id)
  };
}
function anySignal(signals) {
  const S = AbortSignal;
  if (typeof S.any === "function") {
    return { signal: S.any(signals), cleanup: () => void 0 };
  }
  const c = new AbortController();
  const listeners = [];
  const cleanup = () => {
    for (const { s, fn } of listeners) s.removeEventListener("abort", fn);
    listeners.length = 0;
  };
  for (const s of signals) {
    if (s.aborted) {
      cleanup();
      c.abort(s.reason);
      return { signal: c.signal, cleanup };
    }
    const fn = () => {
      cleanup();
      c.abort(s.reason);
    };
    listeners.push({ s, fn });
    s.addEventListener("abort", fn, { once: true });
  }
  return { signal: c.signal, cleanup };
}
function createApiClient(options) {
  const timeouts = options.timeoutMs ?? { read: 15e3, write: 3e4 };
  const credentials = options.credentials ?? resolveCredentials(options.baseUrl);
  const debugEnabled = options.debug !== false;
  let renewInFlight = null;
  async function renewOnce() {
    if (!renewInFlight) {
      renewInFlight = Promise.resolve().then(() => options.renewAnonymousSession()).finally(() => {
        renewInFlight = null;
      });
    }
    try {
      await renewInFlight;
    } catch (e) {
      throw toApiError(e);
    }
  }
  async function request(method, path, body, init = {}, retried = false) {
    const doFetch = options.fetch ?? globalThis.fetch;
    const isRead = method === "GET" || method === "HEAD";
    const ms = init.timeoutMs ?? (isRead ? timeouts.read : timeouts.write);
    const timer = timeoutSignal(ms);
    const combined = init.signal ? anySignal([init.signal, timer.signal]) : null;
    const signal = combined ? combined.signal : timer.signal;
    const headers = { Accept: "application/json", ...options.headers, ...init.headers };
    const token = options.getSessionToken?.();
    if (token) headers["X-Replica-Session"] = token;
    if (init.requestId) headers["X-Request-Id"] = init.requestId;
    const payload = preparePayload(headers, body);
    let res;
    let parsed;
    try {
      try {
        res = await doFetch(joinUrl(options.baseUrl, path), { method, headers, body: payload, signal, credentials });
      } catch (e) {
        if (init.signal?.aborted) throw new ApiError({ kind: "aborted", cause: e });
        if (timer.signal.aborted) throw new ApiError({ kind: "timeout", cause: e, debug: `${method} timeout ${ms}ms` });
        throw toApiError(e);
      }
      try {
        parsed = await readBody(res);
      } catch (e) {
        if (init.signal?.aborted) throw new ApiError({ kind: "aborted", cause: e });
        if (timer.signal.aborted) throw new ApiError({ kind: "timeout", cause: e });
        throw new ApiError({ kind: res.ok ? "bad_response" : "server", status: res.status, cause: e });
      }
    } finally {
      combined?.cleanup();
      timer.cleanup();
    }
    if (!res.ok) {
      const err = errorFromResponse(res.status, parsed.json, res.headers.get("retry-after"));
      if (debugEnabled) logDebug(method, path, res.status, err.code);
      if (err.kind === "unauthorized") {
        if (options.legacyAnonymousSession && options.renewAnonymousSession && !retried) {
          await renewOnce();
          return request(method, path, body, init, true);
        }
        options.onUnauthorized?.(err);
      }
      throw err;
    }
    if (parsed.jsonError) {
      if (debugEnabled) logDebug(method, path, res.status, "bad_json");
      throw new ApiError({ kind: "bad_response", status: res.status, debug: "invalid JSON" });
    }
    const value = parsed.empty ? void 0 : parsed.json;
    if (!init.parse) return value;
    try {
      return init.parse(value);
    } catch (e) {
      if (debugEnabled) logDebug(method, path, res.status, "bad_shape");
      throw new ApiError({ kind: "bad_response", status: res.status, cause: e, debug: "response validation failed" });
    }
  }
  return {
    request: (m, p, b, i) => request(m.toUpperCase(), p, b, i),
    get: (p, i) => request("GET", p, void 0, i),
    post: (p, b, i) => request("POST", p, b, i),
    put: (p, b, i) => request("PUT", p, b, i),
    patch: (p, b, i) => request("PATCH", p, b, i),
    delete: (p, i) => request("DELETE", p, void 0, i)
  };
}
function normalizeForKey(value, ancestors) {
  if (value === null || typeof value !== "object") return value;
  if (ancestors.has(value)) return "[circular]";
  const maybeToJson = value;
  if (typeof maybeToJson.toJSON === "function") {
    ancestors.add(value);
    try {
      return normalizeForKey(maybeToJson.toJSON(), ancestors);
    } finally {
      ancestors.delete(value);
    }
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item) => normalizeForKey(item, ancestors));
    }
    const record = value;
    const out = {};
    for (const key of Object.keys(record).sort()) {
      out[key] = normalizeForKey(record[key], ancestors);
    }
    return out;
  } finally {
    ancestors.delete(value);
  }
}
function stableKey(value) {
  const normalized = normalizeForKey(value, /* @__PURE__ */ new Set());
  const json = JSON.stringify(normalized);
  return json === void 0 ? "undefined" : json;
}
function useRequest(key, fn, options = {}) {
  const { enabled = true, refetchOn, subscribe } = options;
  const [state, setState] = react.useState({
    status: enabled ? "loading" : "idle",
    refreshing: false
  });
  const fnRef = react.useRef(fn);
  fnRef.current = fn;
  const generation = react.useRef(0);
  const controller = react.useRef(null);
  const mounted = react.useRef(true);
  const k = stableKey(key);
  const run = react.useCallback((mode) => {
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    const gen = ++generation.current;
    setState(
      (s) => mode === "background" && s.status === "ready" ? { ...s, refreshing: true } : { data: mode === "background" ? s.data : void 0, status: "loading", refreshing: false }
    );
    fnRef.current(c.signal).then(
      (data) => {
        if (!mounted.current || gen !== generation.current) return;
        setState({ data, status: "ready", refreshing: false });
      },
      (e) => {
        if (!mounted.current || gen !== generation.current) return;
        const err = toApiError(e);
        if (err.kind === "aborted" && c.signal.aborted) return;
        setState(
          (s) => s.status === "ready" && mode === "background" ? { ...s, refreshing: false, error: err } : { data: void 0, error: err, status: "error", refreshing: false }
        );
      }
    );
  }, []);
  react.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);
  react.useEffect(() => {
    if (!enabled) {
      controller.current?.abort();
      generation.current++;
      setState({ status: "idle", refreshing: false });
      return;
    }
    run("load");
  }, [k, enabled]);
  const reload = react.useCallback(() => {
    if (enabled) run("background");
  }, [enabled, run]);
  const retry = react.useCallback(() => {
    if (enabled) run("load");
  }, [enabled, run]);
  const focus = refetchOn?.includes("focus");
  const visible = refetchOn?.includes("visible");
  react.useEffect(() => {
    if (!enabled || !focus && !visible) return;
    const onFocus = () => reload();
    const onVisible = () => {
      if (document.visibilityState === "visible") reload();
    };
    if (focus) window.addEventListener("focus", onFocus);
    if (visible) document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, focus, visible, reload]);
  react.useEffect(() => {
    if (!enabled || !subscribe) return;
    return subscribe(reload);
  }, [enabled, subscribe, reload]);
  return { ...state, retry, reload };
}
function newRequestId() {
  return brojsLoader.createRequestId();
}
function useMutation(fn, options = {}) {
  const [state, setState] = react.useState({ pending: false });
  const lock = react.useRef(false);
  const generation = react.useRef(0);
  const fnRef = react.useRef(fn);
  fnRef.current = fn;
  const optsRef = react.useRef(options);
  optsRef.current = options;
  const pendingId = react.useRef(null);
  const controller = react.useRef(null);
  const mounted = react.useRef(true);
  react.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);
  const run = react.useCallback(async (input) => {
    if (lock.current) return void 0;
    lock.current = true;
    const gen = ++generation.current;
    const key = stableKey(input);
    if (!pendingId.current || pendingId.current.key !== key) pendingId.current = { id: newRequestId(), key };
    const requestId = pendingId.current.id;
    const c = new AbortController();
    controller.current = c;
    if (mounted.current) setState({ pending: true });
    let rollback = void 0;
    try {
      rollback = optsRef.current.optimistic?.(input);
      const out = await fnRef.current(input, { requestId, signal: c.signal });
      if (gen !== generation.current) return void 0;
      pendingId.current = null;
      if (mounted.current) setState({ pending: false });
      optsRef.current.onSuccess?.(out, input);
      return out;
    } catch (e) {
      if (gen !== generation.current) return void 0;
      const err = toApiError(e);
      if (typeof rollback === "function") rollback();
      if (!err.retryable) pendingId.current = null;
      if (err.kind === "aborted") {
        if (mounted.current) setState({ pending: false });
        return void 0;
      }
      if (err.kind === "conflict") optsRef.current.onConflict?.(err);
      optsRef.current.onError?.(err, input);
      if (mounted.current) setState({ pending: false, error: err });
      return void 0;
    } finally {
      if (gen === generation.current) {
        lock.current = false;
        if (controller.current === c) controller.current = null;
      }
    }
  }, []);
  const reset = react.useCallback(() => {
    generation.current++;
    controller.current?.abort();
    controller.current = null;
    lock.current = false;
    pendingId.current = null;
    if (mounted.current) setState({ pending: false });
  }, []);
  return {
    run,
    pending: state.pending,
    error: state.error,
    fieldErrors: state.error?.kind === "validation" ? state.error.fields : void 0,
    reset
  };
}
function ErrorBoundaryKey({ children }) {
  return /* @__PURE__ */ jsxRuntime.jsx(jsxRuntime.Fragment, { children });
}
class ErrorBoundary extends react.Component {
  state = { error: null, key: 0 };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }
  componentDidUpdate(prev) {
    if (!this.state.error) return;
    const a = prev.resetKeys ?? [];
    const b = this.props.resetKeys ?? [];
    if (a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]))) this.reset();
  }
  reset = () => {
    this.setState((s) => ({ error: null, key: s.key + 1 }));
  };
  render() {
    const { error, key } = this.state;
    const { fallback, homeHref = "/", title = "Раздел не отобразился", minHeight, children } = this.props;
    if (!error) return /* @__PURE__ */ jsxRuntime.jsx(ErrorBoundaryKey, { children }, key);
    if (typeof fallback === "function") return fallback({ error, reset: this.reset });
    if (fallback !== void 0) return fallback;
    return /* @__PURE__ */ jsxRuntime.jsx(
      Skeleton.ErrorState,
      {
        title,
        description: "Что-то пошло не так. Попробуйте ещё раз.",
        onRetry: this.reset,
        minHeight,
        secondaryAction: homeHref ? /* @__PURE__ */ jsxRuntime.jsx(Skeleton.Button, { as: "a", href: homeHref, variant: "ghost", size: "sm", children: "На главную" }) : null
      }
    );
  }
}
function RequestState({
  status,
  error,
  onRetry,
  skeleton,
  idleFallback,
  minHeight,
  isEmpty,
  empty,
  errorTitle = "Не удалось загрузить",
  children,
  className
}) {
  let content;
  if (status === "idle") {
    content = idleFallback ?? null;
  } else if (status === "loading") {
    content = /* @__PURE__ */ jsxRuntime.jsxs("div", { "aria-busy": "true", "aria-live": "polite", children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { css: Skeleton.visuallyHidden, children: "Загрузка…" }),
      skeleton ?? /* @__PURE__ */ jsxRuntime.jsx(Skeleton.Skeleton, { height: 16, lines: 3, gap: 10 })
    ] });
  } else if (status === "error") {
    const e = toApiError(error);
    content = /* @__PURE__ */ jsxRuntime.jsx(Skeleton.ErrorState, { title: errorTitle, description: e.userMessage, onRetry, minHeight });
  } else if (isEmpty && empty) {
    content = empty;
  } else {
    content = typeof children === "function" ? children() : children;
  }
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className, "data-request-status": status, style: { minHeight }, children: content });
}
const inlineCss = react$1.css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 8px 12px;
  border-radius: ${Skeleton.tokens.radius.sm};
  background: ${Skeleton.tokens.color.coralSoft};
  color: ${Skeleton.tokens.color.coral};
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.sm};
  font-weight: ${Skeleton.tokens.font.weight.medium};
`;
function InlineError({ error, onRetry, retryLabel = "Повторить", className }) {
  if (!error) return null;
  const e = toApiError(error);
  if (e.kind === "aborted") return null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { role: "alert", css: inlineCss, className, children: [
    /* @__PURE__ */ jsxRuntime.jsx("span", { children: e.userMessage }),
    onRetry && e.retryable && /* @__PURE__ */ jsxRuntime.jsx(Skeleton.Button, { variant: "ghost", size: "sm", onClick: onRetry, children: retryLabel })
  ] });
}
function getFieldError(source, name) {
  if (!source) return void 0;
  if (source instanceof ApiError) return source.fields?.[name];
  if (typeof source === "object") {
    const v = source[name];
    return typeof v === "string" ? v : void 0;
  }
  return void 0;
}
function FieldError({ name, error, id, className }) {
  const text = getFieldError(error, name);
  if (!text) return null;
  return /* @__PURE__ */ jsxRuntime.jsx(
    "p",
    {
      id,
      "aria-live": "polite",
      className,
      "data-field": name,
      css: { margin: 0, color: Skeleton.tokens.color.coral, fontSize: Skeleton.tokens.font.size.xs, fontWeight: Skeleton.tokens.font.weight.medium, fontFamily: Skeleton.tokens.font.sans },
      children: text
    }
  );
}
exports.ApiError = ApiError;
exports.DEFAULT_ERROR_MESSAGES = DEFAULT_ERROR_MESSAGES;
exports.ErrorBoundary = ErrorBoundary;
exports.FieldError = FieldError;
exports.InlineError = InlineError;
exports.PROVIDER_MESSAGES = PROVIDER_MESSAGES;
exports.RequestState = RequestState;
exports.createApiClient = createApiClient;
exports.defaultMessage = defaultMessage;
exports.errorFromResponse = errorFromResponse;
exports.getFieldError = getFieldError;
exports.isApiError = isApiError;
exports.kindForStatus = kindForStatus;
exports.newRequestId = newRequestId;
exports.parseRetryAfter = parseRetryAfter;
exports.safeDetail = safeDetail;
exports.stableKey = stableKey;
exports.toApiError = toApiError;
exports.useMutation = useMutation;
exports.useRequest = useRequest;
exports.userMessageOf = userMessageOf;
//# sourceMappingURL=api.cjs.map
