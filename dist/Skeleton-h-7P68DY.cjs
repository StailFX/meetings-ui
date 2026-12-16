"use strict";
const jsxRuntime = require("@emotion/react/jsx-runtime");
const react = require("@emotion/react");
const react$1 = require("react");
const tokens = {
  color: {
    pine: "#103f36",
    pineHover: "#185448",
    pineDeep: "#0a2b25",
    pineSoft: "#e7efe9",
    lime: "#d8f6a2",
    bg: "#f4f6f2",
    surface: "#ffffff",
    surfaceSoft: "#fafbf8",
    ink: "#172e29",
    heading: "#132c26",
    muted: "#526961",
    subtle: "#7c948b",
    coral: "#c94a3d",
    coralHover: "#b23e32",
    coralSoft: "#fbecea",
    amber: "#c8841d",
    amberSoft: "#fbf1df",
    success: "#2f7d4f",
    line: "rgba(16, 63, 54, 0.10)",
    lineStrong: "rgba(16, 63, 54, 0.18)",
    lineInput: "rgba(16, 63, 54, 0.28)",
    track: "#e4ebe5",
    disabledBg: "#eef1ec",
    disabledInk: "#8a9a94",
    focusRing: "rgba(16, 63, 54, 0.32)",
    overlay: "rgba(10, 43, 37, 0.42)"
  },
  radius: {
    xs: "6px",
    sm: "10px",
    md: "12px",
    lg: "15px",
    xl: "18px",
    pill: "999px"
  },
  shadow: {
    sm: "0 1px 2px rgba(16, 63, 54, 0.04), 0 6px 18px -6px rgba(16, 63, 54, 0.07)",
    md: "0 1px 2px rgba(16, 63, 54, 0.04), 0 10px 26px -10px rgba(16, 63, 54, 0.09)",
    hover: "0 2px 6px rgba(16, 63, 54, 0.06), 0 12px 28px -10px rgba(16, 63, 54, 0.14)",
    popover: "0 2px 6px rgba(16, 63, 54, 0.08), 0 18px 40px -12px rgba(16, 63, 54, 0.22)"
  },
  font: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, Arial, sans-serif',
    pageTitle: "clamp(26px, 2.5vw, 32px)",
    serif: 'Georgia, "Times New Roman", serif',
    size: { xs: "12px", sm: "13px", md: "14px", base: "15px", lg: "17px", xl: "20px" },
    weight: { regular: 400, medium: 550, semibold: 650, bold: 700 }
  },
  control: { heightSm: "32px", heightMd: "40px" },
  z: { popover: 1e3, dialog: 1100, toast: 1200 }
};
const motion = {
  press: "80ms",
  hover: "120ms",
  route: "180ms",
  fast: "160ms",
  base: "240ms",
  slow: "320ms",
  ms: { fast: 160, base: 240, slow: 320 },
  easing: "cubic-bezier(0.2, 0, 0, 1)"
};
function transition(props, speed = "base") {
  const list = Array.isArray(props) ? props : [props];
  return list.map((p) => `${p} ${motion[speed]} ${motion.easing}`).join(", ");
}
const reducedMotionCss = react.css`
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-delay: 0ms !important;
      transition-delay: 0ms !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
const focusRing = react.css`
  outline: 2px solid ${tokens.color.pine};
  outline-offset: 2px;
`;
const useIsoLayoutEffect = typeof window !== "undefined" ? react$1.useLayoutEffect : react$1.useEffect;
function useControllableState(value, defaultValue, onChange) {
  const [inner, setInner] = react$1.useState(defaultValue);
  const controlled = value !== void 0;
  const current = controlled ? value : inner;
  const onChangeRef = react$1.useRef(onChange);
  onChangeRef.current = onChange;
  const set = react$1.useCallback(
    (next) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled]
  );
  return [current, set];
}
function mergeRefs(...refs) {
  return (node) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else ref.current = node;
    }
  };
}
function joinIds(...ids) {
  const s = ids.filter(Boolean).join(" ");
  return s || void 0;
}
function useOutsideClick(refs, handler, enabled) {
  const handlerRef = react$1.useRef(handler);
  handlerRef.current = handler;
  react$1.useEffect(() => {
    if (!enabled) return;
    const onDown = (e) => {
      const t = e.target;
      if (!t) return;
      if (refs.some((r) => r.current && r.current.contains(t))) return;
      handlerRef.current();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [enabled]);
}
function usePopoverPlacement(anchor, open, estimatedHeight = 320) {
  const [placement, setPlacement] = react$1.useState("bottom");
  useIsoLayoutEffect(() => {
    if (!open || !anchor.current || typeof window === "undefined") return;
    const trigger = anchor.current;
    const container = trigger.parentElement;
    const viewport = window.visualViewport;
    const popup = container?.querySelector(":scope > [data-placement]");
    if (popup?.showPopover) {
      popup.setAttribute("popover", "manual");
      try {
        popup.showPopover();
      } catch (error) {
        popup.removeAttribute("popover");
        if (!(error instanceof DOMException && error.name === "InvalidStateError")) throw error;
      }
    }
    const update = () => {
      const rect = trigger.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const inset = parseFloat(getComputedStyle(trigger).getPropertyValue("--replica-sticky-height")) || 0;
      const below = top + (viewport?.height ?? window.innerHeight) - rect.bottom;
      const above = rect.top - Math.max(top, inset);
      const flip = below < estimatedHeight && above > below;
      setPlacement(flip ? "top" : "bottom");
      const space = Math.max(80, Math.floor(flip ? above : below) - 12);
      container?.style.setProperty("--replica-list-space", `${space}px`);
      if (!popup?.hasAttribute("popover")) return;
      const calendar = popup.getAttribute("role") === "dialog";
      if (calendar && window.matchMedia("(max-width: 900px), (max-height: 740px)").matches) {
        popup.style.removeProperty("inset");
        return;
      }
      const left = viewport?.offsetLeft ?? 0;
      const width = Math.min(calendar ? 296 : rect.width, (viewport?.width ?? window.innerWidth) - 16);
      const x = Math.max(left + 8, Math.min(rect.left, left + (viewport?.width ?? window.innerWidth) - width - 8));
      if (!calendar) popup.style.width = `${width}px`;
      const y = flip ? rect.top - popup.offsetHeight - 6 : rect.bottom + 6;
      popup.style.inset = `${Math.max(Math.max(top, inset) + 6, y)}px auto auto ${x}px`;
    };
    update();
    window.addEventListener("resize", update);
    const onScroll = (event) => {
      if (!(event.target instanceof Node) || !popup?.contains(event.target)) update();
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(trigger);
    if (popup) observer?.observe(popup);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      window.removeEventListener("resize", update);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
      if (popup?.isConnected && popup.hasAttribute("popover")) {
        try {
          popup.hidePopover();
        } catch (error) {
          if (!(error instanceof DOMException && error.name === "InvalidStateError")) throw error;
        }
        popup.removeAttribute("popover");
      }
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      container?.style.removeProperty("--replica-list-space");
    };
  }, [open, anchor, estimatedHeight]);
  return placement;
}
function useTypeahead(items, getText, isDisabled) {
  const buffer = react$1.useRef("");
  const timer = react$1.useRef(void 0);
  react$1.useEffect(() => () => clearTimeout(timer.current), []);
  return (char, fromIndex) => {
    clearTimeout(timer.current);
    buffer.current += char.toLowerCase();
    timer.current = setTimeout(() => {
      buffer.current = "";
    }, 500);
    const q = buffer.current;
    const n = items.length;
    const allSame = q.split("").every((c) => c === q[0]);
    const search = allSame ? q[0] : q;
    const start = allSame || q.length === 1 ? fromIndex + 1 : fromIndex;
    for (let i = 0; i < n; i++) {
      const idx = (start + i + n) % n;
      const item = items[idx];
      if (!isDisabled(item) && getText(item).toLowerCase().startsWith(search)) return idx;
    }
    return -1;
  };
}
function isPrintableKey(e) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}
function isDisabledByFieldset(node) {
  let cur = node?.parentElement ?? null;
  while (cur) {
    if (cur.tagName === "FIELDSET" && cur.disabled) {
      let firstLegend = null;
      for (let child = cur.firstElementChild; child; child = child.nextElementSibling) {
        if (child.tagName === "LEGEND") {
          firstLegend = child;
          break;
        }
      }
      if (!firstLegend || !firstLegend.contains(node)) return true;
    }
    cur = cur.parentElement;
  }
  return false;
}
function useFieldsetDisabled(ref, disabled) {
  const [inherited, setInherited] = react$1.useState(false);
  useIsoLayoutEffect(() => {
    if (disabled) {
      setInherited(false);
      return;
    }
    const el = ref.current;
    if (el) setInherited(isDisabledByFieldset(el));
  });
  react$1.useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    if (!el || typeof MutationObserver === "undefined") return;
    const fieldsets = [];
    for (let cur = el.parentElement; cur; cur = cur.parentElement) {
      if (cur.tagName === "FIELDSET") fieldsets.push(cur);
    }
    if (!fieldsets.length) return;
    const sync = () => setInherited(isDisabledByFieldset(el));
    const observer = new MutationObserver(sync);
    for (const fs of fieldsets) {
      observer.observe(fs, { attributes: true, attributeFilter: ["disabled"], childList: true });
    }
    return () => observer.disconnect();
  }, [ref, disabled]);
  return Boolean(disabled) || inherited;
}
const spin = react.keyframes`to { transform: rotate(360deg); }`;
const spinnerCss = react.css`
  display: inline-block;
  flex: none;
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ${spin} 0.7s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
  }
`;
function Spinner({ size = 16, label }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      css: spinnerCss,
      style: { width: size, height: size },
      role: label ? "status" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true
    }
  );
}
const surfaceCss = react.css`
  appearance: none;
  box-sizing: border-box;
  background: transparent;
  border: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:disabled, &[aria-disabled='true'] { cursor: not-allowed; }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 2px; }
  @media (forced-colors: active) {
    &:focus-visible { outline-color: Highlight; }
  }
`;
const ButtonBase = react$1.forwardRef(
  function ButtonBase2({ type = "button", ...props }, ref) {
    return /* @__PURE__ */ jsxRuntime.jsx("button", { type, ...props, ref, css: surfaceCss });
  }
);
const iconCss$1 = react.css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: ${tokens.radius.sm};
  color: ${tokens.color.muted};
  @media (max-width: 900px), (pointer: coarse) { width: 44px; height: 44px; }
  &:hover:not(:disabled) { background: ${tokens.color.pineSoft}; color: ${tokens.color.pine}; }
  &:disabled { opacity: 0.55; }
`;
const IconButton = react$1.forwardRef(
  function IconButton2(props, ref) {
    return /* @__PURE__ */ jsxRuntime.jsx(ButtonBase, { ...props, ref, css: iconCss$1 });
  }
);
const variants = {
  primary: react.css`
    background: ${tokens.color.pine};
    color: #fff;
    border-color: ${tokens.color.pine};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${tokens.color.pineHover};
      border-color: ${tokens.color.pineHover};
    }
    &:active:not(:disabled):not([aria-disabled='true']) {
      background: ${tokens.color.pineDeep};
    }
  `,
  secondary: react.css`
    background: ${tokens.color.surface};
    color: ${tokens.color.pine};
    border-color: ${tokens.color.lineStrong};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      border-color: ${tokens.color.pine};
      background: ${tokens.color.surfaceSoft};
    }
  `,
  ghost: react.css`
    background: transparent;
    color: ${tokens.color.pine};
    border-color: transparent;
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${tokens.color.pineSoft};
    }
  `,
  danger: react.css`
    background: ${tokens.color.coral};
    color: #fff;
    border-color: ${tokens.color.coral};
    &:hover:not(:disabled):not([aria-disabled='true']) {
      background: ${tokens.color.coralHover};
      border-color: ${tokens.color.coralHover};
    }
  `
};
const baseCss = react.css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: ${tokens.radius.sm};
  font-family: ${tokens.font.sans};
  font-weight: ${tokens.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  @media (prefers-reduced-motion: no-preference) {
    transition: ${transition(["background-color", "border-color", "color", "box-shadow"], "hover")},
      ${transition("transform", "press")};
    &:active:not(:disabled):not([aria-disabled='true']) { transform: translateY(1px); }
  }
  &[aria-busy='true'] > :not([data-progress]) { opacity: 0; }
  [data-progress] { position: absolute; inset: 0; display: grid; place-items: center; }

  &:focus-visible {
    outline: 2px solid ${tokens.color.pine};
    outline-offset: 2px;
  }
  &:disabled,
  &[aria-disabled='true'] {
    background: ${tokens.color.disabledBg};
    border-color: ${tokens.color.line};
    color: ${tokens.color.disabledInk};
    cursor: not-allowed;
    box-shadow: none;
  }
  &[aria-busy='true'] {
    cursor: progress;
  }
`;
const iconSlotCss = react.css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
`;
function hasNode(node) {
  return node != null && node !== false && node !== true && node !== "";
}
const sizes = {
  sm: react.css`
    min-height: ${tokens.control.heightSm};
    padding: 6px 12px;
    font-size: ${tokens.font.size.sm};
  `,
  md: react.css`
    min-height: ${tokens.control.heightMd};
    padding: 9px 16px;
    font-size: ${tokens.font.size.md};
  `
};
const Button = react$1.forwardRef(function Button2(props, ref) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    loadingLabel = "Загрузка",
    fullWidth,
    iconLeft,
    iconRight,
    children,
    disabled,
    onClick,
    ...rest
  } = props;
  const buttonRef = react$1.useRef(null);
  const fieldsetDisabled = useFieldsetDisabled(buttonRef, rest.as === "a" ? false : disabled);
  const inactive = Boolean(disabled || loading || rest.as !== "a" && fieldsetDisabled);
  const styles = [baseCss, sizes[size], variants[variant], fullWidth && react.css({ width: "100%" })];
  const content = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    hasNode(iconLeft) && /* @__PURE__ */ jsxRuntime.jsx("span", { css: iconSlotCss, children: iconLeft }),
    hasNode(children) && /* @__PURE__ */ jsxRuntime.jsx("span", { children }),
    hasNode(iconRight) && /* @__PURE__ */ jsxRuntime.jsx("span", { css: iconSlotCss, children: iconRight }),
    loading && /* @__PURE__ */ jsxRuntime.jsx("span", { "data-progress": "", children: /* @__PURE__ */ jsxRuntime.jsx(Spinner, { size: size === "sm" ? 14 : 16 }) }),
    loading && /* @__PURE__ */ jsxRuntime.jsx("span", { css: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }, children: loadingLabel })
  ] });
  const handleClick = (e) => {
    if (inactive) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };
  if (rest.as === "a") {
    const { as: _as2, href, ...anchorRest } = rest;
    return /* @__PURE__ */ jsxRuntime.jsx(
      "a",
      {
        ...anchorRest,
        ref,
        href: inactive ? void 0 : href,
        role: inactive ? "link" : void 0,
        tabIndex: inactive ? 0 : anchorRest.tabIndex,
        "aria-disabled": inactive || void 0,
        "aria-busy": loading || void 0,
        css: styles,
        onClick: handleClick,
        children: content
      }
    );
  }
  const { as: _as, type = "button", ...buttonRest } = rest;
  return /* @__PURE__ */ jsxRuntime.jsx(
    ButtonBase,
    {
      ...buttonRest,
      ref: mergeRefs(ref, buttonRef),
      type,
      "aria-disabled": inactive || void 0,
      "aria-busy": loading || void 0,
      css: styles,
      onClick: handleClick,
      children: content
    }
  );
});
const stateCss = react.css`
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 32px 20px;
  border: 1px dashed ${tokens.color.lineStrong};
  border-radius: ${tokens.radius.lg};
  background: ${tokens.color.surfaceSoft};
  font-family: ${tokens.font.sans};
  text-align: center;
  h3 {
    margin: 0;
    color: ${tokens.color.heading};
    font-size: ${tokens.font.size.base};
    font-weight: ${tokens.font.weight.semibold};
  }
  p {
    max-width: 46ch;
    margin: 0;
    color: ${tokens.color.muted};
    font-size: ${tokens.font.size.md};
    line-height: 1.5;
  }
`;
const iconCss = react.css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 4px;
  border-radius: 50%;
  background: ${tokens.color.pineSoft};
  color: ${tokens.color.pine};
  font-size: 20px;
`;
function EmptyState({ title, description, icon, action, minHeight, className }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("section", { css: stateCss, className, style: { minHeight, alignContent: "center" }, children: [
    icon && /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", css: iconCss, children: icon }),
    /* @__PURE__ */ jsxRuntime.jsx("h3", { children: title }),
    description && /* @__PURE__ */ jsxRuntime.jsx("p", { children: description }),
    action && /* @__PURE__ */ jsxRuntime.jsx("div", { css: { marginTop: 8 }, children: action })
  ] });
}
function ErrorState({
  title = "Не удалось загрузить данные",
  description = "Проверьте соединение и попробуйте ещё раз.",
  onRetry,
  retryLabel = "Повторить",
  retrying = false,
  details,
  secondaryAction,
  minHeight,
  className
}) {
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "section",
    {
      role: "alert",
      css: [stateCss, { borderColor: "rgba(201, 74, 61, 0.35)", background: tokens.color.coralSoft }],
      className,
      style: { minHeight, alignContent: "center" },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", css: [iconCss, { background: "#f6d9d5", color: tokens.color.coral }], children: "!" }),
        /* @__PURE__ */ jsxRuntime.jsx("h3", { children: title }),
        description && /* @__PURE__ */ jsxRuntime.jsx("p", { children: description }),
        details && /* @__PURE__ */ jsxRuntime.jsx("p", { css: { fontSize: tokens.font.size.xs, fontFamily: "ui-monospace, Menlo, monospace" }, children: details }),
        (onRetry || secondaryAction) && /* @__PURE__ */ jsxRuntime.jsxs("div", { css: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 8 }, children: [
          onRetry && /* @__PURE__ */ jsxRuntime.jsx(Button, { variant: "secondary", size: "sm", loading: retrying, onClick: onRetry, children: retryLabel }),
          secondaryAction
        ] })
      ]
    }
  );
}
const shimmer = react.keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;
const blockCss = react.css`
  display: block;
  background: linear-gradient(90deg, ${tokens.color.track} 0%, #f1f4f0 50%, ${tokens.color.track} 100%);
  background-size: 200% 100%;
  animation: ${shimmer} 1.6s linear infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
  }
`;
const px = (v) => typeof v === "number" ? `${v}px` : v;
function Skeleton({ width = "100%", height, radius = tokens.radius.xs, lines = 1, gap = 8, className }) {
  if (lines <= 1) {
    return /* @__PURE__ */ jsxRuntime.jsx(
      "span",
      {
        "aria-hidden": "true",
        "data-skeleton": "",
        className,
        css: blockCss,
        style: { width: px(width), height: px(height), borderRadius: px(radius) }
      }
    );
  }
  return /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", "data-skeleton": "", className, css: { display: "grid", gap }, style: { width: px(width) }, children: Array.from({ length: lines }, (_, i) => /* @__PURE__ */ jsxRuntime.jsx(
    "span",
    {
      css: blockCss,
      style: { height: px(height), borderRadius: px(radius), width: i === lines - 1 ? "62%" : "100%" }
    },
    i
  )) });
}
exports.Button = Button;
exports.ButtonBase = ButtonBase;
exports.EmptyState = EmptyState;
exports.ErrorState = ErrorState;
exports.IconButton = IconButton;
exports.Skeleton = Skeleton;
exports.Spinner = Spinner;
exports.focusRing = focusRing;
exports.isPrintableKey = isPrintableKey;
exports.joinIds = joinIds;
exports.mergeRefs = mergeRefs;
exports.motion = motion;
exports.reducedMotionCss = reducedMotionCss;
exports.tokens = tokens;
exports.transition = transition;
exports.useControllableState = useControllableState;
exports.useFieldsetDisabled = useFieldsetDisabled;
exports.useIsoLayoutEffect = useIsoLayoutEffect;
exports.useOutsideClick = useOutsideClick;
exports.usePopoverPlacement = usePopoverPlacement;
exports.useTypeahead = useTypeahead;
//# sourceMappingURL=Skeleton-h-7P68DY.cjs.map
