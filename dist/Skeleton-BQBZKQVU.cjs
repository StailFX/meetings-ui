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
    serif: 'Georgia, "Times New Roman", serif',
    size: { xs: "12px", sm: "13px", md: "14px", base: "15px", lg: "17px", xl: "20px" },
    weight: { regular: 400, medium: 550, semibold: 650, bold: 700 }
  },
  control: { heightSm: "32px", heightMd: "40px" },
  z: { popover: 1e3, dialog: 1100, toast: 1200 }
};
const motion = {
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
    animation-duration: 1.6s !important;
    animation-iteration-count: infinite !important;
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
const variants = {
  primary: react.css`
    background: ${tokens.color.pine};
    color: #fff;
    border-color: ${tokens.color.pine};
    &:hover:not([aria-disabled='true']) {
      background: ${tokens.color.pineHover};
      border-color: ${tokens.color.pineHover};
    }
    &:active:not([aria-disabled='true']) {
      background: ${tokens.color.pineDeep};
    }
  `,
  secondary: react.css`
    background: ${tokens.color.surface};
    color: ${tokens.color.pine};
    border-color: ${tokens.color.lineStrong};
    &:hover:not([aria-disabled='true']) {
      border-color: ${tokens.color.pine};
      background: ${tokens.color.surfaceSoft};
    }
  `,
  ghost: react.css`
    background: transparent;
    color: ${tokens.color.pine};
    border-color: transparent;
    &:hover:not([aria-disabled='true']) {
      background: ${tokens.color.pineSoft};
    }
  `,
  danger: react.css`
    background: ${tokens.color.coral};
    color: #fff;
    border-color: ${tokens.color.coral};
    &:hover:not([aria-disabled='true']) {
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
  transition: ${transition(["background-color", "border-color", "color", "box-shadow", "transform"], "fast")};

  &:focus-visible {
    outline: 2px solid ${tokens.color.pine};
    outline-offset: 2px;
  }
  &:active:not([aria-disabled='true']) {
    transform: translateY(1px);
  }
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
  const inactive = Boolean(disabled || loading);
  const styles = [baseCss, sizes[size], variants[variant], fullWidth && react.css({ width: "100%" })];
  const content = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    loading ? /* @__PURE__ */ jsxRuntime.jsx(Spinner, { size: size === "sm" ? 14 : 16 }) : iconLeft,
    /* @__PURE__ */ jsxRuntime.jsx("span", { children }),
    !loading && iconRight,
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
    "button",
    {
      ...buttonRest,
      ref,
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
exports.EmptyState = EmptyState;
exports.ErrorState = ErrorState;
exports.Skeleton = Skeleton;
exports.Spinner = Spinner;
exports.focusRing = focusRing;
exports.motion = motion;
exports.reducedMotionCss = reducedMotionCss;
exports.tokens = tokens;
exports.transition = transition;
//# sourceMappingURL=Skeleton-BQBZKQVU.cjs.map
