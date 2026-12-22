import { t as tokens, a as transition, m as motion, u as useIsoLayoutEffect, r as reducedMotionCss, v as visuallyHidden, j as joinIds, b as useMergedRefs, I as IconButton, c as useFieldsetDisabled, d as useOutsideClick, e as chevronCss, i as isDisabledByFieldset, B as Button } from "./Skeleton-CVIK0R6p.js";
import { f, g, E, S, h, k, l, n } from "./Skeleton-CVIK0R6p.js";
import { jsx, jsxs, Fragment } from "@emotion/react/jsx-runtime";
import { css, Global, keyframes } from "@emotion/react";
import { useState, useRef, useCallback, useEffect, useId, forwardRef, useMemo, createContext, useContext } from "react";
import { createPortal } from "react-dom";
const controlCss = css`
  appearance: none;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
  &[type='search']::-webkit-search-cancel-button,
  &[type='search']::-webkit-search-decoration { appearance: none; }
  &::-ms-reveal { display: none; }
  @media (forced-colors: none) {
    &:-webkit-autofill {
      -webkit-text-fill-color: ${tokens.color.ink};
      -webkit-box-shadow: 0 0 0 1000px ${tokens.color.surface} inset;
    }
  }
  box-sizing: border-box;
  width: 100%;
  min-height: ${tokens.control.heightMd};
  padding: 9px 12px;
  border: 1px solid ${tokens.color.lineInput};
  border-radius: ${tokens.radius.sm};
  background: ${tokens.color.surface};
  color: ${tokens.color.ink};
  font: inherit;
  font-family: ${tokens.font.sans};
  font-size: ${tokens.font.size.md};
  @media (max-width: 900px), (pointer: coarse) {
    &:is(input, textarea) { font-size: 16px; }
  }
  line-height: 1.45;
  text-align: left;
  transition: ${transition(["border-color", "box-shadow", "background-color"], "fast")};

  &::placeholder {
    color: ${tokens.color.subtle};
  }
  &:hover:not(:disabled):not([aria-disabled='true']):not([data-disabled='true']) {
    border-color: ${tokens.color.pine};
  }
  &:focus-visible,
  &[data-focus-within='true'] {
    outline: none;
    border-color: ${tokens.color.pine};
    box-shadow: 0 0 0 3px ${tokens.color.focusRing};
  }
  &[aria-invalid='true'],
  &[data-invalid='true'] {
    border-color: ${tokens.color.coral};
  }
  &[aria-invalid='true']:focus-visible,
  &[data-invalid='true'][data-focus-within='true'] {
    box-shadow: 0 0 0 3px rgba(201, 74, 61, 0.28);
  }
  &:disabled,
  &[aria-disabled='true'],
  &[data-disabled='true'] {
    background: ${tokens.color.disabledBg};
    color: ${tokens.color.disabledInk};
    border-color: ${tokens.color.line};
    cursor: not-allowed;
  }
`;
const popoverCss = css`
  position: absolute;
  left: 0;
  z-index: ${tokens.z.popover};
  box-sizing: border-box;
  min-width: 100%;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: ${tokens.color.surface};
  border: 1px solid ${tokens.color.line};
  border-radius: ${tokens.radius.md};
  box-shadow: ${tokens.shadow.popover};
  font-family: ${tokens.font.sans};
  &[popover] {
    position: fixed;
    min-width: 0;
    color: ${tokens.color.ink};
    margin: 0;
  }
  animation: replica-pop-in ${motion.fast} ${motion.easing};

  &[data-placement='bottom'] {
    top: calc(100% + 6px);
  }
  &[data-placement='top'] {
    bottom: calc(100% + 6px);
  }

  @keyframes replica-pop-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
`;
const listboxCss = css`
  ${popoverCss};
  width: 100%;
  max-height: min(280px, var(--replica-list-space, 280px));
  overflow-y: auto;
  overscroll-behavior: contain;
`;
const optionCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  white-space: normal;
  > svg { flex: none; }
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; }
  border-radius: ${tokens.radius.xs};
  color: ${tokens.color.ink};
  font-size: ${tokens.font.size.md};
  cursor: pointer;
  user-select: none;

  &[data-active='true'] {
    background: ${tokens.color.pineSoft};
  }
  &[aria-selected='true'] {
    font-weight: ${tokens.font.weight.semibold};
    color: ${tokens.color.pine};
  }
  &[aria-disabled='true'] {
    color: ${tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
function useControllableState(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== void 0;
  const current = controlled ? value : inner;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const set = useCallback(
    (next) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled]
  );
  return [current, set];
}
function usePopoverPlacement(anchor, open, estimatedHeight = 320) {
  const [placement, setPlacement] = useState("bottom");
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
      const minY = Math.max(top, inset) + 6;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      const maxY = Math.max(minY, top + viewportHeight - popup.offsetHeight - 6);
      const y = flip ? rect.top - popup.offsetHeight - 6 : rect.bottom + 6;
      const clampedY = Math.min(Math.max(minY, y), maxY);
      popup.style.inset = `${clampedY}px auto auto ${x}px`;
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
      popup?.style.removeProperty("width");
      popup?.style.removeProperty("inset");
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      container?.style.removeProperty("--replica-list-space");
    };
  }, [open, anchor, estimatedHeight]);
  return placement;
}
function useTypeahead(items, getText, isDisabled) {
  const buffer = useRef("");
  const timer = useRef(void 0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reset = () => {
    clearTimeout(timer.current);
    buffer.current = "";
  };
  const match = (char, fromIndex) => {
    clearTimeout(timer.current);
    buffer.current += char.toLowerCase();
    timer.current = setTimeout(() => {
      buffer.current = "";
    }, 500);
    const q = buffer.current;
    const n2 = items.length;
    const allSame = q.split("").every((c) => c === q[0]);
    const search = allSame ? q[0] : q;
    const start = allSame || q.length === 1 ? fromIndex + 1 : fromIndex;
    for (let i = 0; i < n2; i++) {
      const idx = (start + i + n2) % n2;
      const item = items[idx];
      if (!isDisabled(item) && getText(item).toLowerCase().startsWith(search)) return idx;
    }
    return -1;
  };
  return Object.assign(match, { reset });
}
function isPrintableKey(e) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}
function ReplicaGlobalStyles({ stableScrollbar = true }) {
  return /* @__PURE__ */ jsx(
    Global,
    {
      styles: [
        reducedMotionCss,
        css`
          @media (forced-colors: none) {
            ::selection { color: ${tokens.color.pineDeep}; background: ${tokens.color.lime}; }
            :root { scrollbar-color: #78968a ${tokens.color.surfaceSoft}; }
            :is(input, textarea) { caret-color: ${tokens.color.pine}; }
            :is(button, a, [role='combobox']) { -webkit-tap-highlight-color: transparent; }
          }
        `,
        stableScrollbar ? css`
              html {
                scrollbar-gutter: stable;
              }
            ` : null
      ]
    }
  );
}
const wrapCss$1 = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow-wrap: anywhere;
  gap: 6px;
  min-width: 0;
  font-family: ${tokens.font.sans};
`;
const labelCss = css`
  color: ${tokens.color.ink};
  font-size: ${tokens.font.size.sm};
  font-weight: ${tokens.font.weight.semibold};
  line-height: 1.3;
  cursor: default;
`;
const hintCss = css`
  margin: 0;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
  line-height: 1.4;
`;
const errorCss = css`
  margin: 0;
  color: ${tokens.color.coral};
  font-size: ${tokens.font.size.xs};
  font-weight: ${tokens.font.weight.medium};
  line-height: 1.4;
`;
function FormField({ label, hint, error, required, hideLabel, id, className, children }) {
  const auto = useId();
  const controlId = id ?? `rf-${auto}`;
  const labelId = `${controlId}-label`;
  const hintId = hint ? `${controlId}-hint` : void 0;
  const errorId = error ? `${controlId}-error` : void 0;
  const onLabelClick = (e) => {
    const el = document.getElementById(controlId);
    if (el && !["INPUT", "TEXTAREA", "BUTTON"].includes(el.tagName)) {
      e.preventDefault();
      el.focus();
    }
  };
  return /* @__PURE__ */ jsxs("div", { css: wrapCss$1, className, children: [
    label != null && /* @__PURE__ */ jsxs("label", { id: labelId, htmlFor: controlId, css: [labelCss, hideLabel && visuallyHidden], onClick: onLabelClick, children: [
      label,
      required && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", css: { color: tokens.color.coral, marginLeft: 3 }, children: "*" })
    ] }),
    children({
      id: controlId,
      labelId,
      "aria-describedby": joinIds(errorId, hintId),
      "aria-invalid": error ? true : void 0,
      "aria-required": required ? true : void 0
    }),
    hint && !error && /* @__PURE__ */ jsx("p", { id: hintId, css: hintCss, children: hint }),
    hint && error && /* @__PURE__ */ jsx("p", { id: hintId, css: visuallyHidden, children: hint }),
    error && /* @__PURE__ */ jsx("p", { id: errorId, "aria-live": "polite", css: errorCss, children: error })
  ] });
}
const pillCss = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid transparent;
  border-radius: ${tokens.radius.pill};
  font-family: ${tokens.font.sans};
  font-size: ${tokens.font.size.xs};
  font-weight: ${tokens.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: ${transition(["background-color", "border-color", "color"], "fast")};

  &:focus-visible {
    outline: 2px solid ${tokens.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${tokens.color.disabledBg};
    color: ${tokens.color.disabledInk};
    border-color: ${tokens.color.line};
    cursor: not-allowed;
  }
`;
const tones = {
  pine: css`
    background: ${tokens.color.pineSoft};
    color: ${tokens.color.pine};
    border-color: rgba(16, 63, 54, 0.14);
    &:hover:not(:disabled) {
      background: #d9e6dc;
      border-color: ${tokens.color.pine};
    }
  `,
  neutral: css`
    background: ${tokens.color.surface};
    color: ${tokens.color.ink};
    border-color: ${tokens.color.lineStrong};
    &:hover:not(:disabled) {
      border-color: ${tokens.color.pine};
      color: ${tokens.color.pine};
    }
  `,
  lime: css`
    background: ${tokens.color.lime};
    color: ${tokens.color.pineDeep};
    &:hover:not(:disabled) {
      background: #c9ef86;
    }
  `
};
const ActionPill = forwardRef(function ActionPill2({ tone = "pine", trailing, leading, children, ...rest }, ref) {
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    leading && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: leading }),
    /* @__PURE__ */ jsx("span", { children }),
    trailing && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: trailing })
  ] });
  if (typeof rest.href === "string") {
    return /* @__PURE__ */ jsx("a", { ...rest, ref, css: [pillCss, tones[tone]], children: inner });
  }
  const { type = "button", ...btn } = rest;
  return /* @__PURE__ */ jsx("button", { ...btn, type, ref, css: [pillCss, tones[tone]], children: inner });
});
const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  "aria-hidden": true,
  focusable: false
};
const ChevronDown = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M4 6l4 4 4-4", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const ChevronLeft = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M10 3.5L5.5 8 10 12.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const ChevronRight = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M6 3.5L10.5 8 6 12.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const CheckIcon = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }) });
const MinusIcon = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M4 8h8", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }) });
const CloseIcon = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }) });
const CalendarIcon = (p) => /* @__PURE__ */ jsxs("svg", { ...base, ...p, children: [
  /* @__PURE__ */ jsx("rect", { x: "2.5", y: "3.5", width: "11", height: "10", rx: "2", stroke: "currentColor", strokeWidth: "1.4" }),
  /* @__PURE__ */ jsx("path", { d: "M2.5 6.5h11M5.5 2v3M10.5 2v3", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" })
] });
const EyeIcon = (p) => /* @__PURE__ */ jsxs("svg", { ...base, ...p, children: [
  /* @__PURE__ */ jsx("path", { d: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z", stroke: "currentColor", strokeWidth: "1.4" }),
  /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "2", stroke: "currentColor", strokeWidth: "1.4" })
] });
const EyeOffIcon = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M2 2l12 12M6.6 6.6a2 2 0 002.8 2.8M4.2 4.5C2.6 5.6 1.5 8 1.5 8S4 12.5 8 12.5c1.3 0 2.4-.4 3.4-1M7 3.6c.3 0 .7-.1 1-.1 4 0 6.5 4.5 6.5 4.5s-.5 1-1.5 2", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) });
const UploadIcon = (p) => /* @__PURE__ */ jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsx("path", { d: "M8 11V3M4.5 6.5L8 3l3.5 3.5M3 13h10", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }) });
function ReplicaMark({ size = 40, inverted = false, className }) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className,
      "aria-hidden": "true",
      focusable: "false",
      width: size,
      height: size,
      viewBox: "0 0 40 40",
      stroke: "currentColor",
      strokeWidth: "3.5",
      strokeLinecap: "round",
      css: {
        flex: "none",
        borderRadius: "29%",
        color: inverted ? tokens.color.pine : tokens.color.lime,
        background: inverted ? tokens.color.lime : tokens.color.pine,
        "& path": { transformOrigin: "center", transition: "transform 240ms ease" },
        "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
          "a:hover & path:nth-of-type(odd)": { transform: "scaleY(1.5)" },
          "a:hover & path:nth-of-type(even)": { transform: "scaleY(0.72)" }
        }
      },
      children: [
        /* @__PURE__ */ jsx("path", { d: "M9.5 15v10" }),
        /* @__PURE__ */ jsx("path", { d: "M16.5 10v20" }),
        /* @__PURE__ */ jsx("path", { d: "M23.5 15v10" }),
        /* @__PURE__ */ jsx("path", { d: "M30.5 10v20" })
      ]
    }
  );
}
const wrapCss = css`
  position: relative;
  display: flex;
  align-items: center;
`;
const adornCss = css`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  color: ${tokens.color.muted};
`;
const TextField = forwardRef(function TextField2({ label, hint, error, required, hideLabel, id, className, type = "text", onValueChange, onChange, endAdornment, startAdornment, ...rest }, ref) {
  return /* @__PURE__ */ jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsxs("div", { css: wrapCss, children: [
    startAdornment && /* @__PURE__ */ jsx("span", { css: [adornCss, { left: 12 }], children: startAdornment }),
    /* @__PURE__ */ jsx(
      "input",
      {
        ...rest,
        ...field,
        ref,
        type,
        required,
        css: [controlCss, startAdornment && { paddingLeft: 36 }, endAdornment && { paddingRight: 54 }],
        onChange: (e) => {
          onChange?.(e);
          onValueChange?.(e.target.value, e);
        }
      }
    ),
    endAdornment && /* @__PURE__ */ jsx("span", { css: [adornCss, { right: 6 }], children: endAdornment })
  ] }) });
});
const SearchField = forwardRef(function SearchField2({ value, onValueChange, clearLabel = "Очистить поиск", ...props }, ref) {
  const input = useRef(null);
  const mergedRef = useMergedRefs(ref, input);
  return /* @__PURE__ */ jsx(
    TextField,
    {
      ...props,
      type: "search",
      ref: mergedRef,
      value,
      onValueChange,
      endAdornment: value && !props.disabled && !props.readOnly ? /* @__PURE__ */ jsx(
        IconButton,
        {
          "aria-label": clearLabel,
          onClick: () => {
            onValueChange("");
            input.current?.focus();
          },
          children: /* @__PURE__ */ jsx(CloseIcon, {})
        }
      ) : null
    }
  );
});
const PasswordField = forwardRef(function PasswordField2({ toggleLabels = { show: "Показать пароль", hide: "Скрыть пароль" }, autoComplete = "current-password", disabled, ...rest }, ref) {
  const [visible, setVisible] = useState(false);
  return /* @__PURE__ */ jsx(
    TextField,
    {
      ...rest,
      ref,
      disabled,
      autoComplete,
      type: visible ? "text" : "password",
      spellCheck: false,
      autoCapitalize: "off",
      endAdornment: /* @__PURE__ */ jsx(
        IconButton,
        {
          "aria-label": visible ? toggleLabels.hide : toggleLabels.show,
          "aria-pressed": visible,
          onMouseDown: (event) => event.preventDefault(),
          disabled,
          onClick: () => setVisible((v) => !v),
          children: visible ? /* @__PURE__ */ jsx(EyeOffIcon, {}) : /* @__PURE__ */ jsx(EyeIcon, {})
        }
      )
    }
  );
});
const areaCss = css`
  display: block;
  resize: none;
  overflow-y: auto;
`;
const TextArea = forwardRef(function TextArea2({ label, hint, error, required, hideLabel, id, className, autosize = true, minRows = 3, maxRows = 14, onValueChange, onChange, value, ...rest }, ref) {
  const inner = useRef(null);
  const mergedRef = useMergedRefs(ref, inner);
  const resize = useCallback(() => {
    const el = inner.current;
    if (!el || !autosize || typeof window === "undefined") return;
    const cs = window.getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 20;
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const min = line * minRows + pad + border;
    const max = line * maxRows + pad + border;
    el.style.height = "auto";
    const next = Math.min(Math.max(el.scrollHeight + border, min), max);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight + border > max ? "auto" : "hidden";
  }, [autosize, minRows, maxRows]);
  useIsoLayoutEffect(() => {
    resize();
  }, [value, resize]);
  return /* @__PURE__ */ jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsx(
    "textarea",
    {
      rows: minRows,
      ...rest,
      ...field,
      value,
      ref: mergedRef,
      required,
      css: [controlCss, areaCss],
      onChange: (e) => {
        onChange?.(e);
        onValueChange?.(e.target.value, e);
        resize();
      }
    }
  ) });
});
const triggerCss$1 = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  &[aria-disabled='true'] {
    cursor: not-allowed;
  }
`;
const triggerSmCss = css`
  min-height: ${tokens.control.heightSm};
  padding: 5px 10px;
`;
const placeholderCss = css`
  color: ${tokens.color.subtle};
`;
const valueTextCss = css`
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: normal;
`;
const descCss$3 = css`
  display: block;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
  font-weight: 400;
`;
function findEnabledOptionIndex(options, from, dir) {
  for (let i = from; i >= 0 && i < options.length; i += dir) {
    if (!options[i].disabled) return i;
  }
  return -1;
}
function handleSelectKeyDown(e, ctx) {
  const { isDisabled, open, active, selectedIndex, options, openList, move, commit, close, typeahead } = ctx;
  if (isDisabled) return;
  const k2 = e.key;
  const first = () => findEnabledOptionIndex(options, 0, 1);
  const last = () => findEnabledOptionIndex(options, options.length - 1, -1);
  if (!open) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k2)) {
      e.preventDefault();
      if (k2 === "ArrowUp" && selectedIndex < 0) openList(last());
      else openList();
    } else if (k2 === "Home") {
      e.preventDefault();
      openList(first());
    } else if (k2 === "End") {
      e.preventDefault();
      openList(last());
    } else if (isPrintableKey(e)) {
      e.preventDefault();
      const i = typeahead(e.key, selectedIndex);
      openList(i >= 0 ? i : void 0);
    }
    return;
  }
  switch (k2) {
    case "ArrowDown": {
      e.preventDefault();
      if (e.altKey) return;
      const n2 = findEnabledOptionIndex(options, active + 1, 1);
      if (n2 >= 0) move(n2);
      break;
    }
    case "ArrowUp": {
      e.preventDefault();
      if (e.altKey) {
        commit(active);
        close();
        return;
      }
      const n2 = findEnabledOptionIndex(options, active - 1, -1);
      if (n2 >= 0) move(n2);
      break;
    }
    case "Home":
      e.preventDefault();
      move(first());
      break;
    case "End":
      e.preventDefault();
      move(last());
      break;
    case "PageDown": {
      e.preventDefault();
      const target = Math.min(Math.max(active, 0) + 10, options.length - 1);
      const forward = findEnabledOptionIndex(options, target, 1);
      const n2 = forward >= 0 ? forward : findEnabledOptionIndex(options, target - 1, -1);
      if (n2 >= 0) move(n2);
      break;
    }
    case "PageUp": {
      e.preventDefault();
      const target = Math.max(active - 10, 0);
      const backward = findEnabledOptionIndex(options, target, -1);
      const n2 = backward >= 0 ? backward : findEnabledOptionIndex(options, target + 1, 1);
      if (n2 >= 0) move(n2);
      break;
    }
    case "Enter":
    case " ":
      e.preventDefault();
      commit(active);
      close();
      break;
    case "Escape":
      e.preventDefault();
      close();
      break;
    case "Tab":
      close();
      break;
    default:
      if (isPrintableKey(e)) {
        e.preventDefault();
        const i = typeahead(e.key, active);
        if (i >= 0) move(i);
      }
  }
}
function Select({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = "Выберите",
  disabled,
  name,
  size = "md",
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  "aria-label": ariaLabel
}) {
  const [selected, setSelected] = useControllableState(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (isDisabled) setOpen(false);
  }, [isDisabled]);
  const [active, setActive] = useState(-1);
  const listId = `${useId()}-listbox`;
  const placement = usePopoverPlacement(triggerRef, open, 290);
  const typeahead = useTypeahead(options, (o) => o.label, (o) => Boolean(o.disabled));
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : void 0;
  const optionId = (i) => `${listId}-opt-${i}`;
  useOutsideClick([rootRef], () => setOpen(false), open);
  const move = (i) => {
    setActive(i);
    if (i >= 0) requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: "nearest" }));
  };
  const openList = (at) => {
    if (isDisabled) return;
    setOpen(true);
    const fallback = selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : findEnabledOptionIndex(options, 0, 1);
    move(at ?? fallback);
  };
  const commit = (i) => {
    const o = options[i];
    if (isDisabled || !o || o.disabled) return;
    setSelected(o.value);
  };
  const close = () => {
    typeahead.reset();
    setOpen(false);
  };
  return /* @__PURE__ */ jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        ...field,
        ref: triggerRef,
        role: "combobox",
        tabIndex: isDisabled ? -1 : 0,
        "aria-controls": open ? listId : void 0,
        "aria-expanded": open,
        "aria-haspopup": "listbox",
        "aria-labelledby": label != null ? labelId : void 0,
        "aria-label": label == null ? ariaLabel : void 0,
        "aria-disabled": isDisabled || void 0,
        "aria-activedescendant": open && active >= 0 ? optionId(active) : void 0,
        css: [controlCss, triggerCss$1, size === "sm" && triggerSmCss],
        onClick: () => open ? close() : openList(),
        onKeyDown: (e) => handleSelectKeyDown(e, { isDisabled, open, active, selectedIndex, options, openList, move, commit, close, typeahead }),
        onBlur: (e) => {
          if (!rootRef.current?.contains(e.relatedTarget)) close();
        },
        children: [
          /* @__PURE__ */ jsx("span", { id: `${field.id}-value`, css: [!selectedOption && placeholderCss, valueTextCss], children: selectedOption ? selectedOption.label : placeholder }),
          /* @__PURE__ */ jsx(ChevronDown, { css: chevronCss })
        ]
      }
    ),
    open && /* @__PURE__ */ jsx("ul", { role: "listbox", id: listId, "aria-labelledby": label != null ? labelId : void 0, "aria-label": label == null ? ariaLabel : void 0, tabIndex: -1, "data-placement": placement, css: listboxCss, children: options.map((o, i) => /* @__PURE__ */ jsxs(
      "li",
      {
        id: optionId(i),
        role: "option",
        "aria-selected": o.value === selected,
        "aria-disabled": o.disabled || void 0,
        "data-active": i === active,
        css: optionCss,
        onMouseDown: (e) => e.preventDefault(),
        onMouseMove: () => !o.disabled && active !== i && setActive(i),
        onClick: () => {
          if (o.disabled) return;
          commit(i);
          close();
          triggerRef.current?.focus();
        },
        children: [
          /* @__PURE__ */ jsxs("span", { children: [
            o.label,
            o.description && /* @__PURE__ */ jsx("span", { css: descCss$3, children: o.description })
          ] }),
          o.value === selected && /* @__PURE__ */ jsx(CheckIcon, {})
        ]
      },
      o.value
    )) }),
    name && /* @__PURE__ */ jsx("input", { type: "hidden", name, value: selected ?? "", disabled: isDisabled })
  ] }) });
}
const emptyCss = css`
  padding: 10px;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.sm};
`;
const chevronWrapCss = css`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  pointer-events: none;
`;
const listResetCss = css`
  list-style: none;
  margin: 0;
  padding: 6px;
`;
const descCss$2 = css`
  display: block;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
  font-weight: 400;
`;
function ComboboxListbox({
  listId,
  placement,
  labelId,
  ariaLabel,
  results,
  selected,
  active,
  emptyText,
  optionId,
  onHover,
  onCommit
}) {
  return /* @__PURE__ */ jsxs("div", { "data-placement": placement, css: [listboxCss, { padding: 0 }], children: [
    /* @__PURE__ */ jsx(
      "ul",
      {
        role: "listbox",
        id: listId,
        "aria-labelledby": labelId,
        "aria-label": ariaLabel,
        css: listResetCss,
        children: results.map((o, i) => /* @__PURE__ */ jsxs(
          "li",
          {
            id: optionId(i),
            role: "option",
            "aria-selected": o.value === selected,
            "aria-disabled": o.disabled || void 0,
            "data-active": i === active,
            css: optionCss,
            onMouseDown: (e) => e.preventDefault(),
            onMouseMove: () => !o.disabled && active !== i && onHover(i),
            onClick: () => onCommit(o),
            children: [
              /* @__PURE__ */ jsxs("span", { children: [
                o.label,
                o.description && /* @__PURE__ */ jsx("span", { css: descCss$2, children: o.description })
              ] }),
              o.value === selected && /* @__PURE__ */ jsx(CheckIcon, {})
            ]
          },
          o.value
        ))
      }
    ),
    results.length === 0 && /* @__PURE__ */ jsx("div", { role: "status", css: emptyCss, children: emptyText })
  ] });
}
const norm = (s) => s.toLowerCase().replace(/ё/g, "е").replace(/[_/]+/g, " ");
function defaultComboboxFilter(o, q) {
  const query = norm(q.trim());
  if (!query) return true;
  const hay = norm([o.label, o.value, ...o.keywords ?? []].join(" "));
  return query.split(/\s+/).every((part) => hay.includes(part));
}
function stepEnabledOption(results, from, dir) {
  const n2 = results.length;
  if (!n2) return -1;
  for (let k2 = 1; k2 <= n2; k2++) {
    const i = ((from + dir * k2) % n2 + n2) % n2;
    if (!results[i].disabled) return i;
  }
  return -1;
}
function handleComboboxKeyDown(e, ctx) {
  const { open, active, dirty, results, openList, move, commit, close, reset } = ctx;
  switch (e.key) {
    case "ArrowDown":
      e.preventDefault();
      if (!open) openList(e.altKey ? void 0 : stepEnabledOption(results, -1, 1));
      else move(stepEnabledOption(results, active, 1));
      break;
    case "ArrowUp":
      e.preventDefault();
      if (!open) openList(stepEnabledOption(results, results.length, -1));
      else move(stepEnabledOption(results, active < 0 ? results.length : active, -1));
      break;
    case "Enter":
      if (open) {
        e.preventDefault();
        const targetIndex = active >= 0 ? active : dirty ? stepEnabledOption(results, -1, 1) : -1;
        if (targetIndex >= 0) commit(results[targetIndex]);
      }
      break;
    case "Escape":
      if (open) {
        e.preventDefault();
        close();
      }
      reset();
      break;
    case "Tab":
      if (open && active >= 0 && dirty) commit(results[active]);
      else {
        close();
        reset();
      }
      break;
  }
}
function useComboboxState({
  options,
  value,
  defaultValue,
  onChange,
  filter,
  maxResults,
  disabled,
  listId,
  rootRef
}) {
  const [selected, setSelected] = useControllableState(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const selectedOption = options.find((o) => o.value === selected);
  const [query, setQuery] = useState(selectedOption?.label ?? "");
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const prevValueRef = useRef(value);
  useEffect(() => {
    if (value !== void 0 && value !== prevValueRef.current) {
      prevValueRef.current = value;
      setDirty(false);
      setQuery(selectedOption?.label ?? "");
      return;
    }
    prevValueRef.current = value;
    if (!dirty) setQuery(selectedOption?.label ?? "");
  }, [value, selectedOption?.label]);
  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setActive(-1);
      setDirty(false);
      setQuery(selectedOption?.label ?? "");
    }
  }, [disabled, open, selectedOption?.label]);
  const results = useMemo(
    () => (dirty ? options.filter((o) => filter(o, query)) : options).slice(0, maxResults),
    [options, filter, query, dirty, maxResults]
  );
  const optionId = (i) => `${listId}-opt-${i}`;
  const reset = () => {
    setDirty(false);
    setQuery(selectedOption?.label ?? "");
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  useOutsideClick([rootRef], () => {
    close();
    reset();
  }, open);
  const move = (i) => {
    setActive(i);
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: "nearest" }));
  };
  const openList = (fallback) => {
    if (disabled) return;
    setOpen(true);
    const idx = results.findIndex((o) => o.value === selected && !o.disabled);
    const target = idx >= 0 ? idx : fallback;
    if (target != null && target >= 0) move(target);
  };
  const commit = (o) => {
    if (disabled || !o || o.disabled) return;
    setSelected(o.value);
    setDirty(false);
    setQuery(o.label);
    close();
  };
  const onInputChange = (nextQuery) => {
    setQuery(nextQuery);
    setDirty(true);
    setOpen(true);
    setActive(-1);
  };
  return { selected, query, dirty, open, active, results, optionId, setActive, openList, move, commit, close, reset, onInputChange };
}
function Combobox({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = "Начните вводить",
  disabled: disabledProp,
  name,
  emptyText = "Ничего не найдено",
  filter = defaultComboboxFilter,
  maxResults = 100,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  "aria-label": ariaLabel
}) {
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const listId = `${useId()}-listbox`;
  const state = useComboboxState({
    options,
    value,
    defaultValue,
    onChange,
    filter,
    maxResults,
    disabled,
    listId,
    rootRef
  });
  const placement = usePopoverPlacement(inputRef, state.open, 290);
  return /* @__PURE__ */ jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        ...field,
        ref: inputRef,
        type: "text",
        role: "combobox",
        autoComplete: "off",
        spellCheck: false,
        "aria-autocomplete": "list",
        "aria-expanded": state.open,
        "aria-controls": state.open ? listId : void 0,
        "aria-label": label == null ? ariaLabel : void 0,
        "aria-activedescendant": state.open && state.active >= 0 ? state.optionId(state.active) : void 0,
        disabled,
        placeholder,
        value: state.query,
        css: [controlCss, { paddingRight: 36 }],
        onChange: (e) => state.onInputChange(e.target.value),
        onClick: () => !state.open && state.openList(),
        onKeyDown: (e) => handleComboboxKeyDown(e, state),
        onBlur: (e) => {
          if (rootRef.current?.contains(e.relatedTarget)) return;
          state.close();
          state.reset();
        }
      }
    ),
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", css: chevronWrapCss, children: /* @__PURE__ */ jsx(ChevronDown, { css: [chevronCss, state.open && { transform: "rotate(180deg)" }] }) }),
    state.open && /* @__PURE__ */ jsx(
      ComboboxListbox,
      {
        listId,
        placement,
        labelId: label != null ? labelId : void 0,
        ariaLabel: label == null ? ariaLabel : void 0,
        results: state.results,
        selected: state.selected,
        active: state.active,
        emptyText,
        optionId: state.optionId,
        onHover: state.setActive,
        onCommit: state.commit
      }
    ),
    name && /* @__PURE__ */ jsx("input", { type: "hidden", name, value: state.selected ?? "", disabled })
  ] }) });
}
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
function parseIsoDate(iso) {
  if (!iso) return null;
  const m = ISO_RE.exec(iso);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (mo < 0 || mo > 11 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, m: mo, d };
}
function toIsoDate({ y, m, d }) {
  return `${String(y).padStart(4, "0")}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
}
function toUtc({ y, m, d }) {
  return new Date(Date.UTC(y, m, d));
}
function fromUtc(dt) {
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate() };
}
function addDays(v, n2) {
  const dt = toUtc(v);
  dt.setUTCDate(dt.getUTCDate() + n2);
  return fromUtc(dt);
}
function addMonths(v, n2) {
  const total = v.y * 12 + v.m + n2;
  const y = Math.floor(total / 12);
  const m = (total % 12 + 12) % 12;
  return { y, m, d: Math.min(v.d, daysInMonth(y, m)) };
}
function weekdayMon(v) {
  return (toUtc(v).getUTCDay() + 6) % 7;
}
function compareYmd(a, b) {
  return a.y - b.y || a.m - b.m || a.d - b.d;
}
function todayYmd() {
  const now = /* @__PURE__ */ new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}
const RU_MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь"
];
const RU_MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря"
];
const RU_WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const RU_WEEKDAYS = ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"];
function formatRuDate(v) {
  return `${v.d} ${RU_MONTHS_GENITIVE[v.m]} ${v.y}`;
}
function isYmdDisabled(v, { minY, maxY, isDateDisabled }) {
  return minY != null && compareYmd(v, minY) < 0 || maxY != null && compareYmd(v, maxY) > 0 || Boolean(isDateDisabled?.(toIsoDate(v)));
}
function clampYmd(v, minY, maxY) {
  if (minY && compareYmd(v, minY) < 0) return minY;
  if (maxY && compareYmd(v, maxY) > 0) return maxY;
  return v;
}
function buildCalendarRows(focused) {
  const first = { y: focused.y, m: focused.m, d: 1 };
  const lead = weekdayMon(first);
  const dim = daysInMonth(focused.y, focused.m);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = i - lead + 1;
    cells.push(d >= 1 && d <= dim ? { y: focused.y, m: focused.m, d } : null);
  }
  return Array.from({ length: 6 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}
function getMonthNavState(focused, minY, maxY) {
  const first = { y: focused.y, m: focused.m, d: 1 };
  const prevMonthLast = addDays(first, -1);
  const nextMonthFirst = addMonths(first, 1);
  return {
    prevDisabled: minY != null && compareYmd(prevMonthLast, minY) < 0,
    nextDisabled: maxY != null && compareYmd(nextMonthFirst, maxY) > 0
  };
}
function nextDateForKey(focused, key, shiftKey) {
  switch (key) {
    case "ArrowRight":
      return addDays(focused, 1);
    case "ArrowLeft":
      return addDays(focused, -1);
    case "ArrowDown":
      return addDays(focused, 7);
    case "ArrowUp":
      return addDays(focused, -7);
    case "Home":
      return addDays(focused, -weekdayMon(focused));
    case "End":
      return addDays(focused, 6 - weekdayMon(focused));
    case "PageUp":
      return addMonths(focused, shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(focused, shiftKey ? 12 : 1);
    default:
      return null;
  }
}
function handleCalendarDialogKey(e, dialogEl, onClose) {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    onClose();
    return;
  }
  if (e.key === "Tab" && dialogEl) {
    const nodes = Array.from(dialogEl.querySelectorAll('button:not(:disabled), [tabindex="0"]'));
    if (!nodes.length) return;
    if (e.shiftKey && document.activeElement === nodes[0]) {
      e.preventDefault();
      nodes[nodes.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === nodes[nodes.length - 1]) {
      e.preventDefault();
      nodes[0].focus();
    }
  }
}
const triggerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
`;
const dialogCss = css`
  ${popoverCss};
  width: min(296px, calc(100vw - 24px));
  @media (max-width: 900px), (max-height: 740px) {
    &&& {
      position: fixed;
      inset: calc(50dvh + var(--replica-sticky-height, 0px) / 2) auto auto 50%;
      translate: -50% -50%;
      width: min(328px, calc(100vw - 24px));
      max-height: calc(100dvh - var(--replica-sticky-height, 0px) - 24px);
      overflow-y: auto;
      overscroll-behavior: contain;
      box-shadow: ${tokens.shadow.popover}, 0 0 0 100vmax rgba(13, 50, 43, 0.16);
    }
  }
  min-width: 0;
  padding: 12px;
`;
const headCss$2 = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  h2 {
    margin: 0;
    font-size: ${tokens.font.size.md};
    font-weight: ${tokens.font.weight.semibold};
    color: ${tokens.color.heading};
  }
`;
const navBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  @media (pointer: coarse) { width: 44px; height: 44px; }
  padding: 0;
  border: 1px solid transparent;
  border-radius: ${tokens.radius.xs};
  background: transparent;
  color: ${tokens.color.pine};
  cursor: pointer;
  &:hover:not(:disabled) { background: ${tokens.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 1px; }
  &:disabled { color: ${tokens.color.disabledInk}; cursor: not-allowed; }
`;
const gridCss = css`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  th {
    padding: 4px 0;
    color: ${tokens.color.muted};
    font-size: ${tokens.font.size.xs};
    font-weight: ${tokens.font.weight.medium};
    text-align: center;
  }
  th[data-weekend='true'] { color: ${tokens.color.coral}; }
  td { padding: 1px; text-align: center; }
`;
const dayCss = css`
  cursor: pointer;
  outline: none;
  user-select: none;
  & > span {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    border-radius: ${tokens.radius.xs};
    color: ${tokens.color.ink};
    font-size: ${tokens.font.size.md};
    font-variant-numeric: tabular-nums;
    transition: ${transition(["background-color", "color"], "fast")};
  }
  &[data-weekend='true'] > span { color: ${tokens.color.coral}; }
  &:hover:not([aria-disabled='true']) > span { background: ${tokens.color.pineSoft}; }
  &[aria-current='date'] > span { box-shadow: inset 0 0 0 1px ${tokens.color.pine}; }
  &[aria-selected='true'] > span {
    background: ${tokens.color.pine};
    color: #fff;
    font-weight: ${tokens.font.weight.semibold};
  }
  &[aria-disabled='true'] { cursor: not-allowed; }
  &[aria-disabled='true'] > span { color: ${tokens.color.disabledInk}; text-decoration: line-through; }
  &:focus-visible > span { outline: 2px solid ${tokens.color.pine}; outline-offset: 1px; }
`;
const footCss$1 = css`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid ${tokens.color.line};
`;
const textBtnCss = css`
  padding: 6px 10px;
  border: 0;
  border-radius: ${tokens.radius.xs};
  background: transparent;
  color: ${tokens.color.pine};
  font: inherit;
  font-size: ${tokens.font.size.sm};
  font-weight: ${tokens.font.weight.semibold};
  cursor: pointer;
  &:hover:not(:disabled) { background: ${tokens.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 1px; }
  &:disabled { color: ${tokens.color.disabledInk}; cursor: not-allowed; }
`;
function CalendarGrid({
  dialogRef,
  gridRef,
  dialogId,
  headingId,
  placement,
  focused,
  selected,
  today,
  prevDisabled,
  nextDisabled,
  todayDisabled,
  todayLabel,
  clearLabel,
  clearable,
  isDisabled,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onSelectToday,
  onClear,
  onGridKey,
  onDialogKey
}) {
  const rows = buildCalendarRows(focused);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: dialogRef,
      id: dialogId,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": headingId,
      "data-placement": placement,
      css: dialogCss,
      onKeyDown: onDialogKey,
      children: [
        /* @__PURE__ */ jsxs("div", { css: headCss$2, children: [
          /* @__PURE__ */ jsx("button", { type: "button", css: navBtnCss, "aria-label": "Предыдущий месяц", disabled: prevDisabled, onClick: onPrevMonth, children: /* @__PURE__ */ jsx(ChevronLeft, {}) }),
          /* @__PURE__ */ jsxs("h2", { id: headingId, "aria-live": "polite", children: [
            RU_MONTHS[focused.m],
            " ",
            focused.y
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", css: navBtnCss, "aria-label": "Следующий месяц", disabled: nextDisabled, onClick: onNextMonth, children: /* @__PURE__ */ jsx(ChevronRight, {}) })
        ] }),
        /* @__PURE__ */ jsxs("table", { ref: gridRef, role: "grid", "aria-labelledby": headingId, css: gridCss, onKeyDown: onGridKey, children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: RU_WEEKDAYS_SHORT.map((w, i) => /* @__PURE__ */ jsx("th", { scope: "col", abbr: RU_WEEKDAYS[i], "data-weekend": i >= 5, children: w }, w)) }) }),
          /* @__PURE__ */ jsx("tbody", { children: rows.map((row, r) => /* @__PURE__ */ jsx("tr", { children: row.map((c, i) => {
            if (!c) return /* @__PURE__ */ jsx("td", { role: "gridcell" }, i);
            const isSel = selected != null && compareYmd(c, selected) === 0;
            const isFocus = compareYmd(c, focused) === 0;
            const isToday = compareYmd(c, today) === 0;
            const dis = isDisabled(c);
            return /* @__PURE__ */ jsx(
              "td",
              {
                role: "gridcell",
                css: dayCss,
                "data-date": toIsoDate(c),
                "data-weekend": i >= 5,
                tabIndex: isFocus ? 0 : -1,
                "aria-selected": isSel,
                "aria-disabled": dis || void 0,
                "aria-current": isToday ? "date" : void 0,
                "aria-label": `${formatRuDate(c)}, ${RU_WEEKDAYS[i]}`,
                onClick: () => !dis && onSelectDate(c),
                children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: c.d })
              },
              i
            );
          }) }, r)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { css: footCss$1, children: [
          /* @__PURE__ */ jsx("button", { type: "button", css: textBtnCss, disabled: todayDisabled, onClick: onSelectToday, children: todayLabel }),
          clearable && /* @__PURE__ */ jsx("button", { type: "button", css: textBtnCss, disabled: selected == null, onClick: onClear, children: clearLabel })
        ] })
      ]
    }
  );
}
function DatePicker({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  isDateDisabled,
  placeholder = "Выберите дату",
  disabled: disabledProp,
  name,
  today: todayIso,
  todayLabel = "Сегодня",
  clearLabel = "Очистить",
  clearable = true,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className,
  "aria-label": ariaLabel
}) {
  const [selectedIso, setSelectedIso] = useControllableState(value, defaultValue, onChange);
  const selected = parseIsoDate(selectedIso);
  const today = parseIsoDate(todayIso) ?? todayYmd();
  const minY = parseIsoDate(min);
  const maxY = parseIsoDate(max);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(selected ?? today);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const gridRef = useRef(null);
  const focusGrid = useRef(false);
  const disabled = useFieldsetDisabled(rootRef, disabledProp);
  const uid = useId();
  const headingId = `${uid}-heading`;
  const dialogId = `${uid}-dialog`;
  const placement = usePopoverPlacement(triggerRef, open, 380);
  const isDisabled = (v) => isYmdDisabled(v, { minY, maxY, isDateDisabled });
  const clamp = (v) => clampYmd(v, minY, maxY);
  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };
  useOutsideClick([rootRef], () => close(false), open);
  useEffect(() => {
    if (disabled && open) {
      focusGrid.current = false;
      setOpen(false);
      return;
    }
    if (!open || !focusGrid.current) return;
    focusGrid.current = false;
    gridRef.current?.querySelector('[tabindex="0"]')?.focus();
  }, [disabled, open, focused]);
  const openDialog = () => {
    if (disabled) return;
    setFocused(clamp(selected ?? today));
    focusGrid.current = true;
    setOpen(true);
  };
  const choose = (v) => {
    if (disabled || isDisabled(v)) return;
    setSelectedIso(toIsoDate(v));
    close();
  };
  const onGridKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(focused);
      return;
    }
    const next = nextDateForKey(focused, e.key, e.shiftKey);
    if (!next) return;
    e.preventDefault();
    setFocused(clamp(next));
    focusGrid.current = true;
  };
  const { prevDisabled, nextDisabled } = getMonthNavState(focused, minY, maxY);
  return /* @__PURE__ */ jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        ...field,
        ref: triggerRef,
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-controls": open ? dialogId : void 0,
        "aria-labelledby": label != null ? `${labelId} ${field.id}-value` : void 0,
        "aria-label": label == null ? ariaLabel : void 0,
        disabled,
        css: [controlCss, triggerCss],
        onClick: () => open ? close() : openDialog(),
        onKeyDown: (e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            openDialog();
          }
        },
        children: [
          /* @__PURE__ */ jsx("span", { id: `${field.id}-value`, css: !selected ? { color: tokens.color.subtle } : void 0, children: selected ? formatRuDate(selected) : placeholder }),
          /* @__PURE__ */ jsx(CalendarIcon, { css: { color: tokens.color.pine, flex: "none" } })
        ]
      }
    ),
    name && /* @__PURE__ */ jsx("input", { type: "hidden", name, value: selected ? toIsoDate(selected) : "", disabled }),
    open && /* @__PURE__ */ jsx(
      CalendarGrid,
      {
        dialogRef,
        gridRef,
        dialogId,
        headingId,
        placement,
        focused,
        selected,
        today,
        prevDisabled,
        nextDisabled,
        todayDisabled: isDisabled(today),
        todayLabel,
        clearLabel,
        clearable,
        isDisabled,
        onPrevMonth: () => setFocused(clamp(addMonths(focused, -1))),
        onNextMonth: () => setFocused(clamp(addMonths(focused, 1))),
        onSelectDate: (c) => {
          setFocused(c);
          choose(c);
        },
        onSelectToday: () => choose(today),
        onClear: () => {
          setSelectedIso(null);
          close();
        },
        onGridKey,
        onDialogKey: (e) => handleCalendarDialogKey(e, dialogRef.current, () => close())
      }
    )
  ] }) });
}
const rowCss$1 = css`
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  font-family: ${tokens.font.sans};
  font-size: ${tokens.font.size.md};
  color: ${tokens.color.ink};
  line-height: 1.4;
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const boxCss$1 = css`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border: 1.5px solid ${tokens.color.lineInput};
  border-radius: ${tokens.radius.xs};
  background: ${tokens.color.surface};
  color: #fff;
  transition: ${transition(["background-color", "border-color", "box-shadow"], "fast")};
  outline: none;

  &[aria-checked='true'],
  &[aria-checked='mixed'] {
    background: ${tokens.color.pine};
    border-color: ${tokens.color.pine};
  }
  &:focus-visible {
    box-shadow: 0 0 0 3px ${tokens.color.focusRing};
    border-color: ${tokens.color.pine};
  }
  &[aria-invalid='true'] { border-color: ${tokens.color.coral}; }
  &[aria-disabled='true'] {
    background: ${tokens.color.disabledBg};
    border-color: ${tokens.color.line};
    color: ${tokens.color.disabledInk};
  }
  svg { width: 14px; height: 14px; }
`;
const descCss$1 = css`
  display: block;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
`;
function Checkbox({
  label,
  description,
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  name,
  value = "on",
  id,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid
}) {
  const [state, setState] = useControllableState(checked, defaultChecked);
  const rootRef = useRef(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const auto = useId();
  const boxId = id ?? `rc-${auto}`;
  const labelId = `${boxId}-label`;
  const descId = description ? `${boxId}-desc` : void 0;
  const toggle = () => {
    if (isDisabled) return;
    const next = state !== true;
    setState(next);
    onChange?.(next);
  };
  const onKeyDown = (e) => {
    if (e.key === " ") e.preventDefault();
  };
  const onKeyUp = (e) => {
    if (e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };
  return /* @__PURE__ */ jsxs("span", { ref: rootRef, css: rowCss$1, className, "data-disabled": isDisabled || void 0, onClick: toggle, children: [
    /* @__PURE__ */ jsx(
      "span",
      {
        id: boxId,
        role: "checkbox",
        tabIndex: isDisabled ? -1 : 0,
        "aria-checked": state,
        "aria-disabled": isDisabled || void 0,
        "aria-labelledby": labelId,
        "aria-describedby": [descId, describedBy].filter(Boolean).join(" ") || void 0,
        "aria-invalid": invalid || void 0,
        css: boxCss$1,
        onKeyDown,
        onKeyUp,
        children: state === "mixed" ? /* @__PURE__ */ jsx(MinusIcon, {}) : state ? /* @__PURE__ */ jsx(CheckIcon, {}) : null
      }
    ),
    /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("span", { id: labelId, children: label }),
      description && /* @__PURE__ */ jsx("span", { id: descId, css: descCss$1, children: description })
    ] }),
    name && state === true && /* @__PURE__ */ jsx("input", { type: "hidden", name, value, disabled: isDisabled })
  ] });
}
const rowCss = css`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${tokens.font.sans};
  font-size: ${tokens.font.size.md};
  color: ${tokens.color.ink};
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const trackCss$1 = css`
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: ${tokens.radius.pill};
  background: ${tokens.color.lineInput};
  cursor: inherit;
  transition: ${transition("background-color", "base")};

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(10, 43, 37, 0.25);
    transition: ${transition("transform", "base")};
  }
  &[aria-checked='true'] { background: ${tokens.color.pine}; }
  &[aria-checked='true']::after { transform: translateX(16px); }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 2px; }
  &:disabled { background: ${tokens.color.disabledBg}; }
  &:disabled::after { box-shadow: none; background: ${tokens.color.surfaceSoft}; }
  &:disabled[aria-checked='true'] { background: #a9bcb5; }
`;
const trackSmCss = css`
  width: 32px;
  height: 20px;
  &::after {
    width: 14px;
    height: 14px;
  }
  &[aria-checked='true']::after {
    transform: translateX(12px);
  }
`;
const descCss = css`
  display: block;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
`;
function Switch({
  label,
  description,
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  name,
  id,
  className,
  size = "md"
}) {
  const [on, setOn] = useControllableState(checked, defaultChecked, onChange);
  const rootRef = useRef(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const auto = useId();
  const switchId = id ?? `rs-${auto}`;
  const labelId = `${switchId}-label`;
  const descId = description ? `${switchId}-desc` : void 0;
  return /* @__PURE__ */ jsxs("span", { ref: rootRef, css: rowCss, className, "data-disabled": isDisabled || void 0, children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        id: switchId,
        type: "button",
        role: "switch",
        "aria-checked": on,
        "aria-labelledby": labelId,
        "aria-describedby": descId,
        disabled: isDisabled,
        css: [trackCss$1, size === "sm" && trackSmCss],
        onClick: () => !isDisabled && setOn(!on)
      }
    ),
    /* @__PURE__ */ jsxs("span", { onClick: () => !isDisabled && setOn(!on), children: [
      /* @__PURE__ */ jsx("span", { id: labelId, children: label }),
      description && /* @__PURE__ */ jsx("span", { id: descId, css: descCss, children: description })
    ] }),
    name && /* @__PURE__ */ jsx("input", { type: "hidden", name, value: on ? "on" : "off", disabled: isDisabled })
  ] });
}
function addTagBatch(current, raw, { max, allowDuplicates, validate }) {
  let next = [...current];
  let error = null;
  for (const r of raw) {
    const tag = r.trim();
    if (!tag) continue;
    if (max != null && next.length >= max) {
      error = `Не больше ${max}`;
      break;
    }
    if (!allowDuplicates && next.some((x) => x.toLowerCase() === tag.toLowerCase())) continue;
    const v = validate?.(tag) ?? null;
    if (v) {
      error = v;
      continue;
    }
    next = [...next, tag];
  }
  return { next, error, changed: next.length !== current.length };
}
const boxCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: ${tokens.control.heightMd};
  padding: 5px 8px;
  cursor: text;
`;
const tagCss = css`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  max-width: 100%;
  padding: 3px 4px 3px 10px;
  border-radius: ${tokens.radius.pill};
  background: ${tokens.color.pineSoft};
  color: ${tokens.color.pine};
  font-size: ${tokens.font.size.sm};
  font-weight: ${tokens.font.weight.medium};
  line-height: 1.3;
  animation: replica-tag-in ${motion.fast} ${motion.easing};
  @keyframes replica-tag-in {
    from {
      opacity: 0;
      transform: scale(0.92);
    }
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
const removeCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  @media (pointer: coarse) { width: 36px; height: 36px; }
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: ${transition("background-color", "fast")};
  &:hover:not(:disabled) { background: rgba(16, 63, 54, 0.12); }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 0; }
  svg { width: 12px; height: 12px; }
`;
const inputCss = css`
  flex: 1 0 120px;
  min-width: 80px;
  padding: 4px 2px;
  border: 0;
  outline: none;
  background: transparent;
  color: ${tokens.color.ink};
  font: inherit;
  font-size: ${tokens.font.size.md};
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; font-size: 16px; }
  &::placeholder { color: ${tokens.color.subtle}; }
`;
const tagListCss = css`
  display: contents;
  list-style: none;
  margin: 0;
  padding: 0;
`;
function TagInput({
  value,
  defaultValue = [],
  onChange,
  placeholder = "Введите и нажмите Enter",
  disabled,
  max,
  validate,
  allowDuplicates = false,
  removeLabel = (tag) => `Удалить ${tag}`,
  name,
  label,
  hint,
  error,
  required,
  hideLabel,
  id,
  className
}) {
  const [tags, setTags] = useControllableState(value, defaultValue, onChange);
  const tagsRef = useRef(tags);
  tagsRef.current = tags;
  const [draft, setDraft] = useState("");
  const [localError, setLocalError] = useState(null);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  const commitTags = (next) => {
    tagsRef.current = next;
    setTags(next);
  };
  const add = (raw) => {
    if (isDisabled) return null;
    const res = addTagBatch(tagsRef.current, raw, { max, allowDuplicates, validate });
    setLocalError(res.error);
    if (res.changed) commitTags(res.next);
    return res.error;
  };
  const removeAt = (i) => {
    if (isDisabled) return;
    commitTags(tagsRef.current.filter((_, k2) => k2 !== i));
    inputRef.current?.focus();
  };
  const onKeyDown = (e) => {
    if (isDisabled) return;
    if (e.key === "Enter" || e.key === ",") {
      if (!draft.trim()) {
        if (e.key === ",") e.preventDefault();
        return;
      }
      e.preventDefault();
      if (!add([draft])) setDraft("");
    } else if (e.key === "Backspace" && draft === "" && tagsRef.current.length > 0) {
      e.preventDefault();
      commitTags(tagsRef.current.slice(0, -1));
    }
  };
  const onPaste = (e) => {
    const text = e.clipboardData.getData("text");
    if (!/[,;\n]/.test(text)) return;
    e.preventDefault();
    add(text.split(/[,;\n]/));
  };
  return /* @__PURE__ */ jsx(FormField, { label, hint, error: error ?? localError ?? void 0, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsxs(
    "div",
    {
      ref: rootRef,
      css: [controlCss, boxCss],
      "data-focus-within": focused,
      "data-disabled": isDisabled || void 0,
      "data-invalid": field["aria-invalid"] || void 0,
      onClick: () => !isDisabled && inputRef.current?.focus(),
      children: [
        tags.length > 0 && /* @__PURE__ */ jsx("ul", { "aria-label": "Добавлено", css: tagListCss, children: tags.map((tag, i) => /* @__PURE__ */ jsxs("li", { css: tagCss, children: [
          /* @__PURE__ */ jsx("span", { children: tag }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              css: removeCss,
              "aria-label": removeLabel(tag),
              disabled: isDisabled,
              onMouseDown: (e) => e.preventDefault(),
              onClick: (e) => {
                e.stopPropagation();
                removeAt(i);
              },
              children: /* @__PURE__ */ jsx(CloseIcon, {})
            }
          )
        ] }, `${tag}-${i}`)) }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ...field,
            ref: inputRef,
            type: "text",
            css: inputCss,
            value: draft,
            disabled: isDisabled,
            placeholder: tags.length ? "" : placeholder,
            enterKeyHint: "enter",
            onChange: (e) => {
              setLocalError(null);
              const v = e.target.value;
              if (v.includes(",")) {
                const parts = v.split(",");
                const rest = parts.pop() ?? "";
                add(parts);
                setDraft(rest);
              } else setDraft(v);
            },
            onKeyDown,
            onPaste,
            onFocus: () => setFocused(true),
            onBlur: () => {
              setFocused(false);
              if (draft.trim() && !add([draft])) setDraft("");
            }
          }
        ),
        name && tags.map((tag, i) => /* @__PURE__ */ jsx("input", { type: "hidden", name, value: tag, disabled: isDisabled }, i))
      ]
    }
  ) });
}
const indeterminate = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(150%); }
`;
const rootCss$1 = css`
  display: grid;
  min-width: 0;
  gap: 10px;
  font-family: ${tokens.font.sans};
`;
const headCss$1 = css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  color: ${tokens.color.ink};
  font-size: ${tokens.font.size.sm};
  font-weight: ${tokens.font.weight.medium};
  span[aria-hidden] {
    margin-inline-start: auto;
    color: ${tokens.color.pine};
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
`;
const trackCss = css`
  position: relative;
  overflow: hidden;
  border-radius: ${tokens.radius.pill};
  background: ${tokens.color.track};
  box-shadow: inset 0 0 0 1px rgb(16 63 54 / 7%);
  &[aria-valuenow]::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent calc(100% - 2px), rgb(255 255 255 / 68%) 0)
      0 0 / 25% 100%;
    pointer-events: none;
  }
`;
const fillCss = css`
  height: 100%;
  border-radius: inherit;
  transform-origin: left center;
  transition: ${transition(["transform", "background-color"], "slow")};
  background-image: linear-gradient(90deg, transparent, rgb(255 255 255 / 13%));
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;
const indeterminateFillCss = css`
  ${fillCss};
  width: 40%;
  background-color: ${tokens.color.pine};
  animation: ${indeterminate} 1.2s ease-in-out infinite alternate;
`;
const toneColor = {
  pine: tokens.color.pine,
  amber: tokens.color.amber,
  coral: tokens.color.coral
};
function toneForPercent(pct, [warn, danger] = [75, 90]) {
  if (pct >= danger) return "coral";
  if (pct >= warn) return "amber";
  return "pine";
}
function Bar({
  role,
  value,
  min = 0,
  max = 100,
  label,
  valueText,
  hideLabel,
  "aria-label": ariaLabel,
  tone = "auto",
  thresholds = [75, 90],
  height = 12,
  className
}) {
  const determinate = typeof value === "number" && Number.isFinite(value);
  const clamped = determinate ? Math.min(Math.max(value, min), max) : min;
  const pct = max > min ? (clamped - min) / (max - min) * 100 : 0;
  const resolvedTone = tone === "auto" ? toneForPercent(pct, thresholds) : tone;
  const text = valueText ?? (determinate ? `${Math.round(pct)}%` : void 0);
  const labelId = `rp-${useId()}`;
  const showHead = !hideLabel && Boolean(label || text);
  return /* @__PURE__ */ jsxs("div", { css: rootCss$1, className, "data-tone": resolvedTone, children: [
    showHead && /* @__PURE__ */ jsxs("div", { css: headCss$1, children: [
      /* @__PURE__ */ jsx("span", { id: labelId, children: label }),
      text && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: text })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        role,
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": determinate ? clamped : void 0,
        "aria-valuetext": text,
        "aria-label": ariaLabel,
        "aria-labelledby": !ariaLabel && showHead && label ? labelId : void 0,
        "aria-busy": role === "progressbar" && !determinate ? true : void 0,
        css: trackCss,
        style: { height },
        children: determinate ? /* @__PURE__ */ jsx("div", { css: fillCss, style: { transform: `scaleX(${pct / 100})`, backgroundColor: toneColor[resolvedTone] } }) : /* @__PURE__ */ jsx("div", { css: indeterminateFillCss })
      }
    )
  ] });
}
function ProgressBar(props) {
  return /* @__PURE__ */ jsx(Bar, { ...props, role: "progressbar", tone: props.tone ?? "pine" });
}
function Meter(props) {
  return /* @__PURE__ */ jsx(Bar, { ...props, role: "meter" });
}
const rootCss = css`
  font-family: ${tokens.font.sans};
  &[data-variant='card'] {
    border: 1px solid ${tokens.color.line};
    border-radius: ${tokens.radius.md};
    background: ${tokens.color.surface};
  }
`;
const buttonCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 12px 14px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: ${tokens.color.ink};
  font: inherit;
  font-size: ${tokens.font.size.md};
  font-weight: ${tokens.font.weight.semibold};
  text-align: left;
  cursor: pointer;
  &:hover:not(:disabled) { color: ${tokens.color.pine}; }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 2px; }
  &:disabled { color: ${tokens.color.disabledInk}; cursor: not-allowed; }
  svg {
    flex: none;
    color: ${tokens.color.muted};
    transition: ${transition("transform", "base")};
  }
  &[aria-expanded='true'] svg { transform: rotate(180deg); }
`;
const panelCss$2 = css`
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows ${motion.base} ${motion.easing},
    visibility 0s linear ${motion.base};
  &[data-open='true'] {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows ${motion.base} ${motion.easing},
      visibility 0s linear 0s;
  }
  & > div {
    min-height: 0;
    overflow: hidden;
  }
`;
const innerCss = css`
  padding: 0 14px 14px;
  color: ${tokens.color.ink};
  font-size: ${tokens.font.size.md};
`;
function Disclosure({
  summary,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  headingLevel,
  className,
  variant = "card"
}) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const isDisabled = useFieldsetDisabled(rootRef, disabled);
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (isOpen) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [isOpen]);
  const buttonId = `${uid}-button`;
  const button = /* @__PURE__ */ jsxs(
    "button",
    {
      id: buttonId,
      type: "button",
      "aria-expanded": isOpen,
      "aria-controls": panelId,
      disabled: isDisabled,
      css: buttonCss,
      onClick: () => !isDisabled && setOpen(!isOpen),
      children: [
        /* @__PURE__ */ jsx("span", { children: summary }),
        /* @__PURE__ */ jsx(ChevronDown, {})
      ]
    }
  );
  const Heading = headingLevel ? `h${headingLevel}` : null;
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, css: rootCss, className, "data-variant": variant, children: [
    Heading ? /* @__PURE__ */ jsx(Heading, { css: { margin: 0, font: "inherit" }, children: button }) : button,
    /* @__PURE__ */ jsx("div", { id: panelId, role: "region", "aria-labelledby": buttonId, "data-open": isOpen, css: panelCss$2, ref: panelRef, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { css: [innerCss, variant === "plain" && { padding: "0 0 8px" }], children }) }) })
  ] });
}
const listCss$1 = css`
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid ${tokens.color.line};
  scrollbar-width: none;
`;
const tabCss = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: ${tokens.color.muted};
  font-family: ${tokens.font.sans};
  font-size: ${tokens.font.size.md};
  font-weight: ${tokens.font.weight.semibold};
  cursor: pointer;
  transition: ${transition("color", "fast")};

  &::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${tokens.color.pine};
    transform: scaleX(0);
    transition: ${transition("transform", "base")};
  }
  &:hover:not(:disabled) { color: ${tokens.color.ink}; }
  &[aria-selected='true'] { color: ${tokens.color.pine}; }
  &[aria-selected='true']::after { transform: scaleX(1); }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: -2px; border-radius: ${tokens.radius.xs}; }
  &:disabled { color: ${tokens.color.disabledInk}; cursor: not-allowed; }
`;
const badgeCss = css`
  padding: 1px 7px;
  border-radius: ${tokens.radius.pill};
  background: ${tokens.color.pineSoft};
  color: ${tokens.color.pine};
  font-size: ${tokens.font.size.xs};
`;
const panelCss$1 = css`
  padding-top: 16px;
  &:focus-visible {
    outline: 2px solid ${tokens.color.pine};
    outline-offset: 2px;
    border-radius: ${tokens.radius.xs};
  }
`;
function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  activation = "automatic",
  "aria-label": ariaLabel,
  className,
  keepMounted = false
}) {
  const firstEnabled = items.find((i) => !i.disabled)?.value;
  const [current, setCurrent] = useControllableState(value, defaultValue ?? firstEnabled, (v) => {
    if (v !== void 0) onChange?.(v);
  });
  const uid = useId();
  const refs = useRef([]);
  const tabId = (i) => `${uid}-tab-${i}`;
  const panelId = (i) => `${uid}-panel-${i}`;
  const tabbableValue = items.some((i) => i.value === current && !i.disabled) ? current : firstEnabled;
  const focusAt = (i) => {
    if (!items[i] || items[i].disabled) return;
    refs.current[i]?.focus();
    if (activation === "automatic") setCurrent(items[i].value);
  };
  const nextEnabled = (from, dir) => {
    const n2 = items.length;
    for (let k2 = 1; k2 <= n2; k2++) {
      const i = ((from + dir * k2) % n2 + n2) % n2;
      if (!items[i].disabled) return i;
    }
    return from;
  };
  const onKeyDown = (e, i) => {
    let target = null;
    if (e.key === "ArrowRight") target = nextEnabled(i, 1);
    else if (e.key === "ArrowLeft") target = nextEnabled(i, -1);
    else if (e.key === "Home") target = nextEnabled(-1, 1);
    else if (e.key === "End") target = nextEnabled(items.length, -1);
    if (target !== null) {
      e.preventDefault();
      focusAt(target);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className, children: [
    /* @__PURE__ */ jsx("div", { role: "tablist", "aria-label": ariaLabel, css: listCss$1, children: items.map((item, i) => {
      const selected = item.value === current;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          ref: (el) => {
            refs.current[i] = el;
          },
          id: tabId(i),
          type: "button",
          role: "tab",
          "aria-selected": selected,
          "aria-controls": keepMounted || selected ? panelId(i) : void 0,
          tabIndex: !item.disabled && item.value === tabbableValue ? 0 : -1,
          disabled: item.disabled,
          css: tabCss,
          onClick: () => setCurrent(item.value),
          onKeyDown: (e) => onKeyDown(e, i),
          children: [
            item.label,
            item.badge != null && /* @__PURE__ */ jsx("span", { css: badgeCss, children: item.badge })
          ]
        },
        item.value
      );
    }) }),
    items.map((item, i) => {
      const selected = item.value === current;
      if (!selected && !keepMounted) return null;
      return /* @__PURE__ */ jsx("div", { id: panelId(i), role: "tabpanel", "aria-labelledby": tabId(i), tabIndex: 0, hidden: !selected, css: panelCss$1, children: item.content }, item.value);
    })
  ] });
}
const fade = keyframes`from { opacity: 0; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px) scale(0.98); }`;
const backdropCss = css`
  position: fixed;
  inset: 0;
  z-index: ${tokens.z.dialog};
  display: grid;
  place-items: center;
  padding: 16px;
  background: ${tokens.color.overlay};
  animation: ${fade} ${motion.base} ${motion.easing};
`;
const panelCss = css`
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - 32px);
  overflow-wrap: anywhere;
  @media (max-height: 480px) { && { overflow-y: auto; display: block; } }
  overflow: hidden;
  border-radius: ${tokens.radius.xl};
  background: ${tokens.color.surface};
  box-shadow: ${tokens.shadow.popover};
  font-family: ${tokens.font.sans};
  color: ${tokens.color.ink};
  animation: ${rise} ${motion.slow} ${motion.easing};
  &:focus { outline: none; }
`;
const headCss = css`
  padding: 20px 56px 0 22px;
  h2 {
    margin: 0;
    color: ${tokens.color.heading};
    font-size: ${tokens.font.size.lg};
    font-weight: ${tokens.font.weight.semibold};
    letter-spacing: -0.02em;
  }
  p {
    margin: 6px 0 0;
    color: ${tokens.color.muted};
    font-size: ${tokens.font.size.md};
  }
`;
const bodyCss = css`
  padding: 16px 22px;
  overflow-y: auto;
`;
const footCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 22px 18px;
  border-top: 1px solid ${tokens.color.line};
  @media (max-width: 480px) {
    > button { flex: 1 1 100%; min-width: 0; white-space: normal; }
  }
`;
const closeCss = css`
  position: absolute;
  top: 8px;
  right: 8px;
`;
const DialogDepthContext = createContext(0);
const openDialogStack = [];
let dialogOrderSeq = 0;
let scrollLockCount = 0;
let savedBodyOverflow = "";
let savedBodyPaddingRight = "";
function pushDialog(id, depth) {
  openDialogStack.push({ id, depth, order: ++dialogOrderSeq });
}
function popDialog(id) {
  const idx = openDialogStack.findIndex((entry) => entry.id === id);
  if (idx >= 0) openDialogStack.splice(idx, 1);
}
function isTopmostDialog(id) {
  if (!openDialogStack.length) return false;
  let top = openDialogStack[0];
  for (let i = 1; i < openDialogStack.length; i += 1) {
    const cur = openDialogStack[i];
    if (cur.depth > top.depth || cur.depth === top.depth && cur.order > top.order) {
      top = cur;
    }
  }
  return top.id === id;
}
function acquireScrollLock() {
  const { body } = document;
  if (scrollLockCount === 0) {
    savedBodyOverflow = body.style.overflow;
    savedBodyPaddingRight = body.style.paddingRight;
    const widthBeforeLock = document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    const delta = document.documentElement.clientWidth - widthBeforeLock;
    if (delta > 0) {
      body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight || "0") + delta}px`;
    }
  }
  scrollLockCount += 1;
}
function releaseScrollLock() {
  if (scrollLockCount <= 0) return;
  scrollLockCount -= 1;
  if (scrollLockCount === 0) {
    const { body } = document;
    body.style.overflow = savedBodyOverflow;
    body.style.paddingRight = savedBodyPaddingRight;
  }
}
const FOCUSABLE = 'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]:not([tabindex="-1"])';
function isFocusableElement(el, boundary) {
  if (el.hasAttribute("disabled")) return false;
  if (el.tabIndex < 0 || el.getAttribute("tabindex") === "-1") return false;
  if (el.closest("[inert], [hidden]")) return false;
  if (isDisabledByFieldset(el)) return false;
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    let cur = el.parentElement;
    while (cur && cur !== boundary) {
      const pcs = window.getComputedStyle(cur);
      if (pcs.display === "none" || pcs.visibility === "hidden") return false;
      cur = cur.parentElement;
    }
  }
  return true;
}
function getFocusableElements(root, boundary = root) {
  if (!root) return [];
  return Array.from(root.querySelectorAll(FOCUSABLE)).filter((el) => isFocusableElement(el, boundary));
}
function findInitialFocusTarget(panel, initialFocusRef) {
  const autoFocus = panel?.querySelector("[data-autofocus]") ?? null;
  const bodyRoot = panel?.querySelector("[data-dialog-body]") ?? null;
  return initialFocusRef?.current ?? (autoFocus && isFocusableElement(autoFocus, panel) ? autoFocus : null) ?? getFocusableElements(bodyRoot, panel)[0] ?? getFocusableElements(panel, panel)[0] ?? panel;
}
function trapDialogTabKey(e, panel) {
  const nodes = getFocusableElements(panel, panel);
  if (!nodes.length) {
    e.preventDefault();
    panel.focus();
    return;
  }
  const active = document.activeElement;
  const idx = active ? nodes.indexOf(active) : -1;
  e.preventDefault();
  if (idx < 0) {
    (e.shiftKey ? nodes[nodes.length - 1] : nodes[0]).focus();
    return;
  }
  const nextIdx = e.shiftKey ? (idx - 1 + nodes.length) % nodes.length : (idx + 1) % nodes.length;
  nodes[nextIdx].focus();
}
function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  initialFocusRef,
  closeOnBackdrop = true,
  role = "dialog",
  width = 520,
  closeLabel = "Закрыть",
  portalContainer
}) {
  const uid = useId();
  const depth = useContext(DialogDepthContext);
  const titleId = `${uid}-title`;
  const descId = description ? `${uid}-desc` : void 0;
  const panelRef = useRef(null);
  const backdropDownRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    pushDialog(uid, depth);
    acquireScrollLock();
    const previous = document.activeElement;
    const panel = panelRef.current;
    if (isTopmostDialog(uid)) {
      findInitialFocusTarget(panel, initialFocusRef)?.focus();
    }
    const onKey = (e) => {
      if (!isTopmostDialog(uid) || e.defaultPrevented) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panel) trapDialogTabKey(e, panel);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      backdropDownRef.current = false;
      popDialog(uid);
      releaseScrollLock();
      if (previous && previous.isConnected && typeof previous.focus === "function") previous.focus();
    };
  }, [open, uid, depth]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        css: backdropCss,
        style: depth > 0 ? { zIndex: tokens.z.dialog + depth } : void 0,
        onMouseDown: (e) => {
          backdropDownRef.current = e.target === e.currentTarget;
        },
        onClick: (e) => {
          const startedOnBackdrop = backdropDownRef.current;
          backdropDownRef.current = false;
          if (closeOnBackdrop && startedOnBackdrop && e.target === e.currentTarget) {
            e.stopPropagation();
            onClose();
          }
        },
        children: /* @__PURE__ */ jsx(DialogDepthContext.Provider, { value: depth + 1, children: /* @__PURE__ */ jsxs(
          "div",
          {
            ref: panelRef,
            role,
            "aria-modal": "true",
            "aria-labelledby": titleId,
            "aria-describedby": descId,
            tabIndex: -1,
            css: panelCss,
            style: { maxWidth: width },
            children: [
              /* @__PURE__ */ jsxs("div", { css: headCss, children: [
                /* @__PURE__ */ jsx("h2", { id: titleId, children: title }),
                description && /* @__PURE__ */ jsx("p", { id: descId, children: description })
              ] }),
              /* @__PURE__ */ jsx(IconButton, { css: closeCss, "aria-label": closeLabel, onClick: onClose, children: /* @__PURE__ */ jsx(CloseIcon, {}) }),
              children != null && /* @__PURE__ */ jsx("div", { css: bodyCss, "data-dialog-body": "", children }),
              footer && /* @__PURE__ */ jsx("div", { css: footCss, children: footer })
            ]
          }
        ) })
      }
    ),
    portalContainer ?? document.body
  );
}
function ConfirmDialog({ confirmLabel, cancelLabel = "Отмена", onConfirm, disabled, ...props }) {
  return /* @__PURE__ */ jsx(
    Dialog,
    {
      ...props,
      role: "alertdialog",
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { "data-autofocus": true, variant: "secondary", onClick: props.onClose, children: cancelLabel }),
        /* @__PURE__ */ jsx(Button, { variant: "danger", disabled, onClick: onConfirm, children: confirmLabel })
      ] })
    }
  );
}
const slide = keyframes`from { opacity: 0; transform: translateY(8px); }`;
const regionCss = css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: ${tokens.z.toast};
  display: flex;
  flex-direction: column;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
`;
const listCss = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  &:not(:empty) + &:not(:empty) {
    margin-top: 8px;
  }
`;
const toastCss = css`
  position: relative;
  display: grid;
  grid-template-columns: 4px 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 12px 12px 12px 0;
  overflow: hidden;
  border: 1px solid ${tokens.color.line};
  border-radius: ${tokens.radius.md};
  background: ${tokens.color.surface};
  box-shadow: ${tokens.shadow.popover};
  font-family: ${tokens.font.sans};
  color: ${tokens.color.ink};
  pointer-events: auto;
  animation: ${slide} ${motion.base} ${motion.easing};
  strong {
    display: block;
    font-size: ${tokens.font.size.md};
    font-weight: ${tokens.font.weight.semibold};
  }
  p {
    margin: 2px 0 0;
    color: ${tokens.color.muted};
    font-size: ${tokens.font.size.sm};
  }
`;
const stripe = {
  info: tokens.color.pine,
  success: tokens.color.success,
  warning: tokens.color.amber,
  error: tokens.color.coral
};
const iconBtnCss = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${tokens.radius.xs};
  background: transparent;
  color: ${tokens.color.muted};
  cursor: pointer;
  &:hover { background: ${tokens.color.pineSoft}; }
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; }
`;
const actionCss = css`
  margin-top: 8px;
  padding: 4px 10px;
  border: 1px solid ${tokens.color.lineStrong};
  border-radius: ${tokens.radius.pill};
  background: transparent;
  color: ${tokens.color.pine};
  font: inherit;
  font-size: ${tokens.font.size.xs};
  font-weight: ${tokens.font.weight.semibold};
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${tokens.color.pine}; outline-offset: 2px; }
`;
function ToastView({ item, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const remaining = useRef(item.duration);
  const versionRef = useRef(item.version);
  useEffect(() => {
    if (versionRef.current !== item.version) {
      versionRef.current = item.version;
      remaining.current = item.duration;
    }
    if (!item.duration || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(onDismiss, Math.max(0, remaining.current));
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [paused, item.duration, item.version, onDismiss]);
  return /* @__PURE__ */ jsxs(
    "li",
    {
      css: toastCss,
      role: item.tone === "error" ? "alert" : "status",
      "aria-atomic": "true",
      "data-tone": item.tone,
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      },
      children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", css: { alignSelf: "stretch", background: stripe[item.tone], margin: "-12px 0" } }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("strong", { children: item.title }),
          item.description && /* @__PURE__ */ jsx("p", { children: item.description }),
          item.action && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              css: actionCss,
              onClick: () => {
                item.action?.onClick();
                onDismiss();
              },
              children: item.action.label
            }
          )
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", css: iconBtnCss, "aria-label": "Закрыть уведомление", onClick: onDismiss, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
      ]
    }
  );
}
const ToastContext = createContext(null);
function ToastProvider({ children, limit = 4, portalContainer }) {
  const [items, setItems] = useState([]);
  const counter = useRef(0);
  const versionCounter = useRef(0);
  const dismissers = useRef(/* @__PURE__ */ new Map());
  const dismiss = useCallback((id) => {
    dismissers.current.delete(id);
    setItems((list) => list.filter((x) => x.id !== id));
  }, []);
  const show = useCallback(
    (o) => {
      const id = o.id ?? `toast-${++counter.current}`;
      const tone = o.tone ?? "info";
      const item = {
        ...o,
        id,
        tone,
        duration: o.duration ?? (tone === "error" ? 8e3 : 5e3),
        version: ++versionCounter.current
      };
      setItems((list) => [...list.filter((x) => x.id !== id), item].slice(-limit));
      return id;
    },
    [limit]
  );
  useEffect(() => {
    const activeIds = new Set(items.map((x) => x.id));
    for (const id of dismissers.current.keys()) {
      if (!activeIds.has(id)) dismissers.current.delete(id);
    }
  }, [items]);
  useEffect(
    () => () => {
      dismissers.current.clear();
    },
    []
  );
  const api = useMemo(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: "success" }),
      warning: (title, description) => show({ title, description, tone: "warning" }),
      error: (title, description) => show({ title, description, tone: "error" }),
      info: (title, description) => show({ title, description, tone: "info" })
    }),
    [show, dismiss]
  );
  const getDismiss = (id) => {
    let fn = dismissers.current.get(id);
    if (!fn) {
      fn = () => {
        dismissers.current.delete(id);
        dismiss(id);
      };
      dismissers.current.set(id, fn);
    }
    return fn;
  };
  const politeItems = items.filter((item) => item.tone !== "error");
  const assertiveItems = items.filter((item) => item.tone === "error");
  return /* @__PURE__ */ jsxs(ToastContext.Provider, { value: api, children: [
    children,
    typeof document !== "undefined" && createPortal(
      /* @__PURE__ */ jsxs("div", { css: regionCss, role: "region", "aria-label": "Уведомления", children: [
        /* @__PURE__ */ jsx("ol", { css: listCss, "aria-live": "polite", "aria-relevant": "additions text", children: politeItems.map((item) => /* @__PURE__ */ jsx(ToastView, { item, onDismiss: getDismiss(item.id) }, item.id)) }),
        /* @__PURE__ */ jsx("ol", { css: listCss, "aria-live": "assertive", "aria-relevant": "additions text", children: assertiveItems.map((item) => /* @__PURE__ */ jsx(ToastView, { item, onDismiss: getDismiss(item.id) }, item.id)) })
      ] }),
      portalContainer ?? document.body
    )
  ] });
}
function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast() требует <ToastProvider> выше по дереву");
  return ctx;
}
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  const units = ["КБ", "МБ", "ГБ"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1).replace(".", ",")} ${units[i]}`;
}
function matchesAccept(file, accept) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}
function buildAutoHint(accept, maxSize) {
  return [
    accept ? `Форматы: ${accept.split(",").map((s) => s.trim()).join(", ")}` : null,
    maxSize ? `до ${formatBytes(maxSize)}` : null
  ].filter(Boolean).join(", ");
}
function partitionDroppedFiles(list, options) {
  const accepted = [];
  const rejected = [];
  Array.from(list).forEach((file, i) => {
    if (!options.multiple && i > 0) {
      rejected.push({ file, reason: "count", message: "Можно загрузить только один файл" });
    } else if (!matchesAccept(file, options.accept)) {
      rejected.push({ file, reason: "type", message: `Формат файла «${file.name}» не поддерживается` });
    } else if (options.maxSize != null && file.size > options.maxSize) {
      rejected.push({ file, reason: "size", message: `Файл «${file.name}» больше ${formatBytes(options.maxSize)}` });
    } else {
      accepted.push(file);
    }
  });
  return { accepted, rejected };
}
const zoneCss = css`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 24px 16px;
  border: 1.5px dashed ${tokens.color.lineInput};
  border-radius: ${tokens.radius.lg};
  background: ${tokens.color.surfaceSoft};
  font-family: ${tokens.font.sans};
  text-align: center;
  cursor: pointer;
  transition: ${transition(["border-color", "background-color"], "fast")};

  &:hover:not([data-disabled='true']) { border-color: ${tokens.color.pine}; }
  &[data-dragging='true'] { border-color: ${tokens.color.pine}; background: ${tokens.color.pineSoft}; }
  &[data-invalid='true'] { border-color: ${tokens.color.coral}; }
  &[data-disabled='true'] {
    background: ${tokens.color.disabledBg};
    border-color: ${tokens.color.line};
    color: ${tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const titleCss = css`
  margin: 0;
  color: ${tokens.color.ink};
  font-size: ${tokens.font.size.md};
  font-weight: ${tokens.font.weight.semibold};
`;
const smallCss = css`
  margin: 0;
  color: ${tokens.color.muted};
  font-size: ${tokens.font.size.xs};
`;
const errorTextCss = css`
  ${smallCss};
  color: ${tokens.color.coral};
  font-weight: ${tokens.font.weight.medium};
`;
const mobileBtnCss = css`
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; }
`;
function FileDropzone({
  accept,
  maxSize,
  multiple = false,
  disabled = false,
  onFiles,
  onReject,
  label = "Перетащите файл сюда",
  hint,
  error,
  buttonLabel = "Выбрать файл",
  dropLabel = "Отпустите, чтобы загрузить",
  progress,
  progressLabel = "Загрузка",
  status,
  className,
  id
}) {
  const auto = useId();
  const baseId = id ?? `rdz-${auto}`;
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const busy = typeof progress === "number";
  const inactive = useFieldsetDisabled(rootRef, disabled) || busy;
  const hintText = hint ?? (buildAutoHint(accept, maxSize) || null);
  const hintId = hintText ? `${baseId}-hint` : void 0;
  const errorId = error ? `${baseId}-error` : void 0;
  const handle = (list) => {
    if (!list || inactive) return;
    const { accepted, rejected } = partitionDroppedFiles(list, { accept, maxSize, multiple });
    if (accepted.length) onFiles(accepted);
    if (rejected.length) onReject?.(rejected);
  };
  const onDragEnter = (e) => {
    e.preventDefault();
    if (inactive) return;
    depth.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e) => {
    e.preventDefault();
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const onDragOver = (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = inactive ? "none" : "copy";
  };
  const onDrop = (e) => {
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    handle(e.dataTransfer?.files ?? null);
  };
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, className, css: { display: "grid", gap: 6 }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        css: zoneCss,
        "data-dragging": dragging || void 0,
        "data-disabled": inactive || void 0,
        "data-invalid": error ? true : void 0,
        "aria-busy": busy || void 0,
        onClick: (e) => {
          if (inactive || e.target.closest("button")) return;
          inputRef.current?.click();
        },
        onDragEnter,
        onDragLeave,
        onDragOver,
        onDrop,
        children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", css: { color: tokens.color.pine, display: "inline-flex" }, children: /* @__PURE__ */ jsx(UploadIcon, { width: 22, height: 22 }) }),
          /* @__PURE__ */ jsx("p", { id: `${baseId}-label`, css: titleCss, children: dragging ? dropLabel : label }),
          hintText && /* @__PURE__ */ jsx("p", { id: hintId, css: smallCss, children: hintText }),
          /* @__PURE__ */ jsx(Button, { variant: "secondary", size: "sm", css: mobileBtnCss, disabled: inactive, "aria-describedby": joinIds(errorId, hintId), onClick: () => inputRef.current?.click(), children: buttonLabel }),
          status && /* @__PURE__ */ jsx("p", { css: smallCss, "aria-live": "polite", children: status }),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: inputRef,
              id: baseId,
              type: "file",
              css: visuallyHidden,
              tabIndex: -1,
              "aria-hidden": "true",
              accept,
              multiple,
              disabled: inactive,
              onChange: (e) => {
                handle(e.target.files);
                e.target.value = "";
              }
            }
          )
        ]
      }
    ),
    busy && /* @__PURE__ */ jsx(ProgressBar, { value: progress, label: progressLabel }),
    error && /* @__PURE__ */ jsx("p", { id: errorId, role: "alert", css: errorTextCss, children: error })
  ] });
}
const FALLBACK_ZONES = [
  "UTC",
  "Europe/Kaliningrad",
  "Europe/Moscow",
  "Europe/Samara",
  "Asia/Yekaterinburg",
  "Asia/Omsk",
  "Asia/Novosibirsk",
  "Asia/Krasnoyarsk",
  "Asia/Irkutsk",
  "Asia/Yakutsk",
  "Asia/Vladivostok",
  "Asia/Magadan",
  "Asia/Kamchatka",
  "Europe/Minsk",
  "Europe/Kyiv",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Almaty",
  "Asia/Tbilisi",
  "Asia/Dubai",
  "America/New_York"
];
function timeZoneOffsetMinutes(timeZone, at = /* @__PURE__ */ new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" }).formatToParts(at);
    const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(tz);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (Number(m[2]) * 60 + Number(m[3] ?? 0));
  } catch {
    return 0;
  }
}
function formatUtcOffset(minutes) {
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}
function getTimeZoneOptions(at = /* @__PURE__ */ new Date()) {
  const intl = Intl;
  let zones = FALLBACK_ZONES;
  try {
    if (typeof intl.supportedValuesOf === "function") zones = intl.supportedValuesOf("timeZone");
  } catch {
  }
  if (!zones.includes("UTC")) zones = ["UTC", ...zones];
  return zones.map((zone) => {
    const offset = timeZoneOffsetMinutes(zone, at);
    const off = formatUtcOffset(offset);
    return {
      value: zone,
      label: `${zone.replace(/_/g, " ")} (${off})`,
      keywords: [off, off.replace("−", "-"), zone.split("/").pop() ?? zone],
      offset
    };
  }).sort((a, b) => a.offset - b.offset || a.value.localeCompare(b.value)).map(({ offset: _o, ...o }) => o);
}
function getLocalTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
export {
  ActionPill,
  Button,
  f as ButtonBase,
  Checkbox,
  Combobox,
  ConfirmDialog,
  DatePicker,
  Dialog,
  Disclosure,
  g as EmptyState,
  E as ErrorState,
  FileDropzone,
  FormField,
  IconButton,
  Meter,
  PasswordField,
  ProgressBar,
  ReplicaGlobalStyles,
  ReplicaMark,
  SearchField,
  Select,
  S as Skeleton,
  h as Spinner,
  Switch,
  Tabs,
  TagInput,
  TextArea,
  TextField,
  ToastProvider,
  k as createMfeThemePalette,
  defaultComboboxFilter,
  l as focusRing,
  formatBytes,
  formatRuDate,
  formatUtcOffset,
  getLocalTimeZone,
  getTimeZoneOptions,
  matchesAccept,
  n as mfePalette,
  motion,
  parseIsoDate,
  reducedMotionCss,
  timeZoneOffsetMinutes,
  toIsoDate,
  tokens,
  toneForPercent,
  transition,
  useControllableState,
  useToast
};
//# sourceMappingURL=index.js.map
