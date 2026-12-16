"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const Skeleton = require("./Skeleton-BcYCrmVy.cjs");
const jsxRuntime = require("@emotion/react/jsx-runtime");
const react = require("@emotion/react");
const react$1 = require("react");
const reactDom = require("react-dom");
function ReplicaGlobalStyles({ stableScrollbar = true }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    react.Global,
    {
      styles: [
        Skeleton.reducedMotionCss,
        react.css`
          @media (forced-colors: none) {
            ::selection { color: ${Skeleton.tokens.color.pineDeep}; background: ${Skeleton.tokens.color.lime}; }
            :root { scrollbar-color: #78968a ${Skeleton.tokens.color.surfaceSoft}; }
            :is(input, textarea) { caret-color: ${Skeleton.tokens.color.pine}; }
            :is(button, a, [role='combobox']) { -webkit-tap-highlight-color: transparent; }
          }
        `,
        stableScrollbar ? react.css`
              html {
                scrollbar-gutter: stable;
              }
            ` : null
      ]
    }
  );
}
const controlCss = react.css`
  appearance: none;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
  &[type='search']::-webkit-search-cancel-button,
  &[type='search']::-webkit-search-decoration { appearance: none; }
  &::-ms-reveal { display: none; }
  @media (forced-colors: none) {
    &:-webkit-autofill {
      -webkit-text-fill-color: ${Skeleton.tokens.color.ink};
      -webkit-box-shadow: 0 0 0 1000px ${Skeleton.tokens.color.surface} inset;
    }
  }
  box-sizing: border-box;
  width: 100%;
  min-height: ${Skeleton.tokens.control.heightMd};
  padding: 9px 12px;
  border: 1px solid ${Skeleton.tokens.color.lineInput};
  border-radius: ${Skeleton.tokens.radius.sm};
  background: ${Skeleton.tokens.color.surface};
  color: ${Skeleton.tokens.color.ink};
  font: inherit;
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.md};
  @media (max-width: 900px), (pointer: coarse) {
    &:is(input, textarea) { font-size: 16px; }
  }
  line-height: 1.45;
  text-align: left;
  transition: ${Skeleton.transition(["border-color", "box-shadow", "background-color"], "fast")};

  &::placeholder {
    color: ${Skeleton.tokens.color.subtle};
  }
  &:hover:not(:disabled):not([aria-disabled='true']) {
    border-color: ${Skeleton.tokens.color.pine};
  }
  &:focus-visible,
  &[data-focus-within='true'] {
    outline: none;
    border-color: ${Skeleton.tokens.color.pine};
    box-shadow: 0 0 0 3px ${Skeleton.tokens.color.focusRing};
  }
  &[aria-invalid='true'] {
    border-color: ${Skeleton.tokens.color.coral};
  }
  &[aria-invalid='true']:focus-visible {
    box-shadow: 0 0 0 3px rgba(201, 74, 61, 0.28);
  }
  &:disabled,
  &[aria-disabled='true'] {
    background: ${Skeleton.tokens.color.disabledBg};
    color: ${Skeleton.tokens.color.disabledInk};
    border-color: ${Skeleton.tokens.color.line};
    cursor: not-allowed;
  }
`;
const popoverCss = react.css`
  position: absolute;
  left: 0;
  z-index: ${Skeleton.tokens.z.popover};
  box-sizing: border-box;
  min-width: 100%;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: ${Skeleton.tokens.color.surface};
  border: 1px solid ${Skeleton.tokens.color.line};
  border-radius: ${Skeleton.tokens.radius.md};
  box-shadow: ${Skeleton.tokens.shadow.popover};
  font-family: ${Skeleton.tokens.font.sans};
  &[popover] {
    position: fixed;
    min-width: 0;
    color: ${Skeleton.tokens.color.ink};
    margin: 0;
  }
  animation: replica-pop-in ${Skeleton.motion.fast} ${Skeleton.motion.easing};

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
const listboxCss = react.css`
  ${popoverCss};
  width: 100%;
  max-height: min(280px, var(--replica-list-space, 280px));
  overflow-y: auto;
  overscroll-behavior: contain;
`;
const optionCss = react.css`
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
  border-radius: ${Skeleton.tokens.radius.xs};
  color: ${Skeleton.tokens.color.ink};
  font-size: ${Skeleton.tokens.font.size.md};
  cursor: pointer;
  user-select: none;

  &[data-active='true'] {
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &[aria-selected='true'] {
    font-weight: ${Skeleton.tokens.font.weight.semibold};
    color: ${Skeleton.tokens.color.pine};
  }
  &[aria-disabled='true'] {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const chevronCss = react.css`
  flex: none;
  width: 16px;
  height: 16px;
  color: ${Skeleton.tokens.color.pine};
  transition: ${Skeleton.transition("transform", "fast")};
  [aria-expanded='true'] > & {
    transform: rotate(180deg);
  }
`;
const visuallyHidden = react.css`
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;
const wrapCss$1 = react.css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow-wrap: anywhere;
  gap: 6px;
  min-width: 0;
  font-family: ${Skeleton.tokens.font.sans};
`;
const labelCss = react.css`
  color: ${Skeleton.tokens.color.ink};
  font-size: ${Skeleton.tokens.font.size.sm};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  line-height: 1.3;
  cursor: default;
`;
const hintCss = react.css`
  margin: 0;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.xs};
  line-height: 1.4;
`;
const errorCss = react.css`
  margin: 0;
  color: ${Skeleton.tokens.color.coral};
  font-size: ${Skeleton.tokens.font.size.xs};
  font-weight: ${Skeleton.tokens.font.weight.medium};
  line-height: 1.4;
`;
function FormField({ label, hint, error, required, hideLabel, id, className, children }) {
  const auto = react$1.useId();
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
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { css: wrapCss$1, className, children: [
    label != null && /* @__PURE__ */ jsxRuntime.jsxs("label", { id: labelId, htmlFor: controlId, css: [labelCss, hideLabel && visuallyHidden], onClick: onLabelClick, children: [
      label,
      required && /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", css: { color: Skeleton.tokens.color.coral, marginLeft: 3 }, children: "*" })
    ] }),
    children({
      id: controlId,
      labelId,
      "aria-describedby": Skeleton.joinIds(errorId, hintId),
      "aria-invalid": error ? true : void 0,
      "aria-required": required ? true : void 0
    }),
    hint && !error && /* @__PURE__ */ jsxRuntime.jsx("p", { id: hintId, css: hintCss, children: hint }),
    hint && error && /* @__PURE__ */ jsxRuntime.jsx("p", { id: hintId, css: visuallyHidden, children: hint }),
    error && /* @__PURE__ */ jsxRuntime.jsx("p", { id: errorId, "aria-live": "polite", css: errorCss, children: error })
  ] });
}
const pillCss = react.css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 11px;
  border: 1px solid transparent;
  border-radius: ${Skeleton.tokens.radius.pill};
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.xs};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: ${Skeleton.transition(["background-color", "border-color", "color"], "fast")};

  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${Skeleton.tokens.color.disabledBg};
    color: ${Skeleton.tokens.color.disabledInk};
    border-color: ${Skeleton.tokens.color.line};
    cursor: not-allowed;
  }
`;
const tones = {
  pine: react.css`
    background: ${Skeleton.tokens.color.pineSoft};
    color: ${Skeleton.tokens.color.pine};
    border-color: rgba(16, 63, 54, 0.14);
    &:hover:not(:disabled) {
      background: #d9e6dc;
      border-color: ${Skeleton.tokens.color.pine};
    }
  `,
  neutral: react.css`
    background: ${Skeleton.tokens.color.surface};
    color: ${Skeleton.tokens.color.ink};
    border-color: ${Skeleton.tokens.color.lineStrong};
    &:hover:not(:disabled) {
      border-color: ${Skeleton.tokens.color.pine};
      color: ${Skeleton.tokens.color.pine};
    }
  `,
  lime: react.css`
    background: ${Skeleton.tokens.color.lime};
    color: ${Skeleton.tokens.color.pineDeep};
    &:hover:not(:disabled) {
      background: #c9ef86;
    }
  `
};
const ActionPill = react$1.forwardRef(function ActionPill2({ tone = "pine", trailing, leading, children, ...rest }, ref) {
  const inner = /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    leading && /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", children: leading }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { children }),
    trailing && /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", children: trailing })
  ] });
  if (typeof rest.href === "string") {
    return /* @__PURE__ */ jsxRuntime.jsx("a", { ...rest, ref, css: [pillCss, tones[tone]], children: inner });
  }
  const { type = "button", ...btn } = rest;
  return /* @__PURE__ */ jsxRuntime.jsx("button", { ...btn, type, ref, css: [pillCss, tones[tone]], children: inner });
});
const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  "aria-hidden": true,
  focusable: false
};
const ChevronDown = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M4 6l4 4 4-4", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const ChevronLeft = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M10 3.5L5.5 8 10 12.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const ChevronRight = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M6 3.5L10.5 8 6 12.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) });
const CheckIcon = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M3.5 8.5l3 3 6-7", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }) });
const MinusIcon = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M4 8h8", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }) });
const CloseIcon = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }) });
const CalendarIcon = (p) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { ...base, ...p, children: [
  /* @__PURE__ */ jsxRuntime.jsx("rect", { x: "2.5", y: "3.5", width: "11", height: "10", rx: "2", stroke: "currentColor", strokeWidth: "1.4" }),
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M2.5 6.5h11M5.5 2v3M10.5 2v3", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" })
] });
const EyeIcon = (p) => /* @__PURE__ */ jsxRuntime.jsxs("svg", { ...base, ...p, children: [
  /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z", stroke: "currentColor", strokeWidth: "1.4" }),
  /* @__PURE__ */ jsxRuntime.jsx("circle", { cx: "8", cy: "8", r: "2", stroke: "currentColor", strokeWidth: "1.4" })
] });
const EyeOffIcon = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M2 2l12 12M6.6 6.6a2 2 0 002.8 2.8M4.2 4.5C2.6 5.6 1.5 8 1.5 8S4 12.5 8 12.5c1.3 0 2.4-.4 3.4-1M7 3.6c.3 0 .7-.1 1-.1 4 0 6.5 4.5 6.5 4.5s-.5 1-1.5 2", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) });
const UploadIcon = (p) => /* @__PURE__ */ jsxRuntime.jsx("svg", { ...base, ...p, children: /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M8 11V3M4.5 6.5L8 3l3.5 3.5M3 13h10", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }) });
function ReplicaMark({ size = 40, inverted = false, className }) {
  return /* @__PURE__ */ jsxRuntime.jsxs(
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
        color: inverted ? Skeleton.tokens.color.pine : Skeleton.tokens.color.lime,
        background: inverted ? Skeleton.tokens.color.lime : Skeleton.tokens.color.pine,
        "& path": { transformOrigin: "center", transition: "transform 240ms ease" },
        "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
          "a:hover & path:nth-of-type(odd)": { transform: "scaleY(1.5)" },
          "a:hover & path:nth-of-type(even)": { transform: "scaleY(0.72)" }
        }
      },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M9.5 15v10" }),
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M16.5 10v20" }),
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M23.5 15v10" }),
        /* @__PURE__ */ jsxRuntime.jsx("path", { d: "M30.5 10v20" })
      ]
    }
  );
}
const wrapCss = react.css`
  position: relative;
  display: flex;
  align-items: center;
`;
const adornCss = react.css`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  color: ${Skeleton.tokens.color.muted};
`;
const TextField = react$1.forwardRef(function TextField2({ label, hint, error, required, hideLabel, id, className, type = "text", onValueChange, onChange, endAdornment, startAdornment, ...rest }, ref) {
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsxRuntime.jsxs("div", { css: wrapCss, children: [
    startAdornment && /* @__PURE__ */ jsxRuntime.jsx("span", { css: [adornCss, { left: 12 }], children: startAdornment }),
    /* @__PURE__ */ jsxRuntime.jsx(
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
    endAdornment && /* @__PURE__ */ jsxRuntime.jsx("span", { css: [adornCss, { right: 6 }], children: endAdornment })
  ] }) });
});
function SearchField({ value, onValueChange, clearLabel = "Очистить поиск", ...props }) {
  const input = react$1.useRef(null);
  return /* @__PURE__ */ jsxRuntime.jsx(
    TextField,
    {
      ...props,
      type: "search",
      ref: input,
      value,
      onValueChange,
      endAdornment: value && !props.disabled && !props.readOnly ? /* @__PURE__ */ jsxRuntime.jsx(Skeleton.IconButton, { "aria-label": clearLabel, onClick: () => {
        onValueChange("");
        input.current?.focus();
      }, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, {}) }) : null
    }
  );
}
const PasswordField = react$1.forwardRef(function PasswordField2({ toggleLabels = { show: "Показать пароль", hide: "Скрыть пароль" }, autoComplete = "current-password", disabled, ...rest }, ref) {
  const [visible, setVisible] = react$1.useState(false);
  return /* @__PURE__ */ jsxRuntime.jsx(
    TextField,
    {
      ...rest,
      ref,
      disabled,
      autoComplete,
      type: visible ? "text" : "password",
      spellCheck: false,
      autoCapitalize: "off",
      endAdornment: /* @__PURE__ */ jsxRuntime.jsx(
        Skeleton.IconButton,
        {
          "aria-label": visible ? toggleLabels.hide : toggleLabels.show,
          "aria-pressed": visible,
          onMouseDown: (event) => event.preventDefault(),
          disabled,
          onClick: () => setVisible((v) => !v),
          children: visible ? /* @__PURE__ */ jsxRuntime.jsx(EyeOffIcon, {}) : /* @__PURE__ */ jsxRuntime.jsx(EyeIcon, {})
        }
      )
    }
  );
});
const areaCss = react.css`
  display: block;
  resize: none;
  overflow-y: auto;
`;
const TextArea = react$1.forwardRef(function TextArea2({ label, hint, error, required, hideLabel, id, className, autosize = true, minRows = 3, maxRows = 14, onValueChange, onChange, value, ...rest }, ref) {
  const inner = react$1.useRef(null);
  const resize = react$1.useCallback(() => {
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
  Skeleton.useIsoLayoutEffect(() => {
    resize();
  }, [value, resize]);
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsxRuntime.jsx(
    "textarea",
    {
      rows: minRows,
      ...rest,
      ...field,
      value,
      ref: Skeleton.mergeRefs(ref, inner),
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
const triggerCss$1 = react.css`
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
const placeholderCss = react.css`
  color: ${Skeleton.tokens.color.subtle};
`;
const descCss$2 = react.css`
  display: block;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.xs};
  font-weight: 400;
`;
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
  const [selected, setSelected] = Skeleton.useControllableState(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const rootRef = react$1.useRef(null);
  const triggerRef = react$1.useRef(null);
  const isDisabled = Skeleton.useFieldsetDisabled(rootRef, disabled);
  const [open, setOpen] = react$1.useState(false);
  react$1.useEffect(() => {
    if (isDisabled) setOpen(false);
  }, [isDisabled]);
  const [active, setActive] = react$1.useState(-1);
  const listId = `${react$1.useId()}-listbox`;
  const placement = Skeleton.usePopoverPlacement(triggerRef, open, 290);
  const typeahead = Skeleton.useTypeahead(options, (o) => o.label, (o) => Boolean(o.disabled));
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : void 0;
  const optionId = (i) => `${listId}-opt-${i}`;
  Skeleton.useOutsideClick([rootRef], () => setOpen(false), open);
  const scrollTo = (i) => {
    if (i < 0) return;
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: "nearest" }));
  };
  const move = (i) => {
    setActive(i);
    scrollTo(i);
  };
  const enabledIndex = (from, dir) => {
    for (let i = from; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) return i;
    return -1;
  };
  const first = () => enabledIndex(0, 1);
  const last = () => enabledIndex(options.length - 1, -1);
  const openList = (at) => {
    if (isDisabled) return;
    setOpen(true);
    const i = at ?? (selectedIndex >= 0 ? selectedIndex : first());
    move(i);
  };
  const commit = (i) => {
    const o = options[i];
    if (isDisabled || !o || o.disabled) return;
    setSelected(o.value);
  };
  const close = () => setOpen(false);
  const onKeyDown = (e) => {
    if (isDisabled) return;
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
        e.preventDefault();
        if (k === "ArrowUp" && selectedIndex < 0) openList(last());
        else openList();
      } else if (k === "Home") {
        e.preventDefault();
        openList(first());
      } else if (k === "End") {
        e.preventDefault();
        openList(last());
      } else if (Skeleton.isPrintableKey(e)) {
        e.preventDefault();
        const i = typeahead(e.key, selectedIndex);
        openList(i >= 0 ? i : void 0);
      }
      return;
    }
    switch (k) {
      case "ArrowDown": {
        e.preventDefault();
        if (e.altKey) return;
        const n = enabledIndex(active + 1, 1);
        if (n >= 0) move(n);
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        if (e.altKey) {
          commit(active);
          close();
          return;
        }
        const n = enabledIndex(active - 1, -1);
        if (n >= 0) move(n);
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
        const n = enabledIndex(Math.min(active + 10, options.length - 1), -1);
        if (n >= 0) move(n);
        break;
      }
      case "PageUp": {
        e.preventDefault();
        const n = enabledIndex(Math.max(active - 10, 0), 1);
        if (n >= 0) move(n);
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
        if (Skeleton.isPrintableKey(e)) {
          e.preventDefault();
          const i = typeahead(e.key, active);
          if (i >= 0) move(i);
        }
    }
  };
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxRuntime.jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        ...field,
        ref: triggerRef,
        role: "combobox",
        tabIndex: isDisabled ? -1 : 0,
        "aria-controls": listId,
        "aria-expanded": open,
        "aria-haspopup": "listbox",
        "aria-labelledby": label != null ? labelId : void 0,
        "aria-label": label == null ? ariaLabel : void 0,
        "aria-disabled": isDisabled || void 0,
        "aria-activedescendant": open && active >= 0 ? optionId(active) : void 0,
        css: [controlCss, triggerCss$1, size === "sm" && { minHeight: Skeleton.tokens.control.heightSm, padding: "5px 10px" }],
        onClick: () => open ? close() : openList(),
        onKeyDown,
        onBlur: (e) => {
          if (!rootRef.current?.contains(e.relatedTarget)) close();
        },
        children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { id: `${field.id}-value`, css: [!selectedOption && placeholderCss, { minWidth: 0, overflowWrap: "anywhere", whiteSpace: "normal" }], children: selectedOption ? selectedOption.label : placeholder }),
          /* @__PURE__ */ jsxRuntime.jsx(ChevronDown, { css: chevronCss })
        ]
      }
    ),
    open && /* @__PURE__ */ jsxRuntime.jsx("ul", { role: "listbox", id: listId, "aria-labelledby": label != null ? labelId : void 0, "aria-label": label == null ? ariaLabel : void 0, tabIndex: -1, "data-placement": placement, css: listboxCss, children: options.map((o, i) => /* @__PURE__ */ jsxRuntime.jsxs(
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
          /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
            o.label,
            o.description && /* @__PURE__ */ jsxRuntime.jsx("span", { css: descCss$2, children: o.description })
          ] }),
          o.value === selected && /* @__PURE__ */ jsxRuntime.jsx(CheckIcon, {})
        ]
      },
      o.value
    )) }),
    name && /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value: selected ?? "" })
  ] }) });
}
const norm = (s) => s.toLowerCase().replace(/ё/g, "е").replace(/[_/]+/g, " ");
function defaultComboboxFilter(o, q) {
  const query = norm(q.trim());
  if (!query) return true;
  const hay = norm([o.label, o.value, ...o.keywords ?? []].join(" "));
  return query.split(/\s+/).every((part) => hay.includes(part));
}
const emptyCss = react.css`
  padding: 10px;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.sm};
`;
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
  const [selected, setSelected] = Skeleton.useControllableState(value, defaultValue, (v) => {
    if (v !== null) onChange?.(v);
  });
  const selectedOption = options.find((o) => o.value === selected);
  const [query, setQuery] = react$1.useState(selectedOption?.label ?? "");
  const [dirty, setDirty] = react$1.useState(false);
  const [open, setOpen] = react$1.useState(false);
  const [active, setActive] = react$1.useState(-1);
  const rootRef = react$1.useRef(null);
  const inputRef = react$1.useRef(null);
  const disabled = Skeleton.useFieldsetDisabled(rootRef, disabledProp);
  const listId = `${react$1.useId()}-listbox`;
  const placement = Skeleton.usePopoverPlacement(inputRef, open, 290);
  const prevValueRef = react$1.useRef(value);
  react$1.useEffect(() => {
    if (value !== void 0 && value !== prevValueRef.current) {
      prevValueRef.current = value;
      setDirty(false);
      setQuery(selectedOption?.label ?? "");
      return;
    }
    prevValueRef.current = value;
    if (!dirty) setQuery(selectedOption?.label ?? "");
  }, [value, selectedOption?.label]);
  react$1.useEffect(() => {
    if (disabled && open) {
      setOpen(false);
      setActive(-1);
      setDirty(false);
      setQuery(selectedOption?.label ?? "");
    }
  }, [disabled, open, selectedOption?.label]);
  const results = react$1.useMemo(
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
  Skeleton.useOutsideClick(
    [rootRef],
    () => {
      close();
      reset();
    },
    open
  );
  const move = (i) => {
    setActive(i);
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView?.({ block: "nearest" }));
  };
  const step = (from, dir) => {
    const n = results.length;
    if (!n) return -1;
    for (let k = 1; k <= n; k++) {
      const i = ((from + dir * k) % n + n) % n;
      if (!results[i].disabled) return i;
    }
    return -1;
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
  const onKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) {
          openList(e.altKey ? void 0 : step(-1, 1));
          return;
        }
        move(step(active, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) {
          openList(step(results.length, -1));
          return;
        }
        move(step(active < 0 ? results.length : active, -1));
        break;
      case "Enter":
        if (open) {
          e.preventDefault();
          const targetIndex = active >= 0 ? active : dirty ? step(-1, 1) : -1;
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
  };
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxRuntime.jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      "input",
      {
        ...field,
        ref: inputRef,
        type: "text",
        role: "combobox",
        autoComplete: "off",
        spellCheck: false,
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": listId,
        "aria-label": label == null ? ariaLabel : void 0,
        "aria-activedescendant": open && active >= 0 ? optionId(active) : void 0,
        disabled,
        placeholder,
        value: query,
        css: [controlCss, { paddingRight: 36 }],
        onChange: (e) => {
          setQuery(e.target.value);
          setDirty(true);
          setOpen(true);
          setActive(-1);
        },
        onClick: () => !open && openList(),
        onKeyDown,
        onBlur: (e) => {
          if (rootRef.current?.contains(e.relatedTarget)) return;
          close();
          reset();
        }
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx(
      "span",
      {
        "aria-hidden": "true",
        css: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", display: "inline-flex", pointerEvents: "none" },
        children: /* @__PURE__ */ jsxRuntime.jsx(ChevronDown, { css: [chevronCss, open && { transform: "rotate(180deg)" }] })
      }
    ),
    open && /* @__PURE__ */ jsxRuntime.jsxs("div", { "data-placement": placement, css: [listboxCss, { padding: 0 }], children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        "ul",
        {
          role: "listbox",
          id: listId,
          "aria-labelledby": label != null ? labelId : void 0,
          "aria-label": label == null ? ariaLabel : void 0,
          css: { listStyle: "none", margin: 0, padding: 6 },
          children: results.map((o, i) => /* @__PURE__ */ jsxRuntime.jsxs(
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
              onClick: () => commit(o),
              children: [
                /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
                  o.label,
                  o.description && /* @__PURE__ */ jsxRuntime.jsx("span", { css: { display: "block", color: Skeleton.tokens.color.muted, fontSize: Skeleton.tokens.font.size.xs, fontWeight: 400 }, children: o.description })
                ] }),
                o.value === selected && /* @__PURE__ */ jsxRuntime.jsx(CheckIcon, {})
              ]
            },
            o.value
          ))
        }
      ),
      results.length === 0 && /* @__PURE__ */ jsxRuntime.jsx("div", { role: "status", css: emptyCss, children: emptyText })
    ] }),
    name && /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value: selected ?? "" })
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
function addDays(v, n) {
  const dt = toUtc(v);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromUtc(dt);
}
function addMonths(v, n) {
  const total = v.y * 12 + v.m + n;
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
const triggerCss = react.css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
`;
const dialogCss = react.css`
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
      box-shadow: ${Skeleton.tokens.shadow.popover}, 0 0 0 100vmax rgba(13, 50, 43, 0.16);
    }
  }
  min-width: 0;
  padding: 12px;
`;
const headCss$2 = react.css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  h2 {
    margin: 0;
    font-size: ${Skeleton.tokens.font.size.md};
    font-weight: ${Skeleton.tokens.font.weight.semibold};
    color: ${Skeleton.tokens.color.heading};
  }
`;
const navBtnCss = react.css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  @media (pointer: coarse) { width: 44px; height: 44px; }
  padding: 0;
  border: 1px solid transparent;
  border-radius: ${Skeleton.tokens.radius.xs};
  background: transparent;
  color: ${Skeleton.tokens.color.pine};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 1px;
  }
  &:disabled {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const gridCss = react.css`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  th {
    padding: 4px 0;
    color: ${Skeleton.tokens.color.muted};
    font-size: ${Skeleton.tokens.font.size.xs};
    font-weight: ${Skeleton.tokens.font.weight.medium};
    text-align: center;
  }
  th[data-weekend='true'] {
    color: ${Skeleton.tokens.color.coral};
  }
  td {
    padding: 1px;
    text-align: center;
  }
`;
const dayCss = react.css`
  cursor: pointer;
  outline: none;
  user-select: none;

  & > span {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    border-radius: ${Skeleton.tokens.radius.xs};
    color: ${Skeleton.tokens.color.ink};
    font-size: ${Skeleton.tokens.font.size.md};
    font-variant-numeric: tabular-nums;
    transition: ${Skeleton.transition(["background-color", "color"], "fast")};
  }
  &[data-weekend='true'] > span {
    color: ${Skeleton.tokens.color.coral};
  }
  &:hover:not([aria-disabled='true']) > span {
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &[aria-current='date'] > span {
    box-shadow: inset 0 0 0 1px ${Skeleton.tokens.color.pine};
  }
  &[aria-selected='true'] > span {
    background: ${Skeleton.tokens.color.pine};
    color: #fff;
    font-weight: ${Skeleton.tokens.font.weight.semibold};
  }
  &[aria-disabled='true'] {
    cursor: not-allowed;
  }
  &[aria-disabled='true'] > span {
    color: ${Skeleton.tokens.color.disabledInk};
    text-decoration: line-through;
  }
  &:focus-visible > span {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 1px;
  }
`;
const footCss$1 = react.css`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid ${Skeleton.tokens.color.line};
`;
const textBtnCss = react.css`
  padding: 6px 10px;
  border: 0;
  border-radius: ${Skeleton.tokens.radius.xs};
  background: transparent;
  color: ${Skeleton.tokens.color.pine};
  font: inherit;
  font-size: ${Skeleton.tokens.font.size.sm};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 1px;
  }
  &:disabled {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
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
  const [selectedIso, setSelectedIso] = Skeleton.useControllableState(value, defaultValue, onChange);
  const selected = parseIsoDate(selectedIso);
  const today = parseIsoDate(todayIso) ?? todayYmd();
  const minY = parseIsoDate(min);
  const maxY = parseIsoDate(max);
  const [open, setOpen] = react$1.useState(false);
  const [focused, setFocused] = react$1.useState(selected ?? today);
  const rootRef = react$1.useRef(null);
  const triggerRef = react$1.useRef(null);
  const disabled = Skeleton.useFieldsetDisabled(rootRef, disabledProp);
  const dialogRef = react$1.useRef(null);
  const gridRef = react$1.useRef(null);
  const focusGrid = react$1.useRef(false);
  const uid = react$1.useId();
  const headingId = `${uid}-heading`;
  const dialogId = `${uid}-dialog`;
  const placement = Skeleton.usePopoverPlacement(triggerRef, open, 380);
  const isDisabled = (v) => minY != null && compareYmd(v, minY) < 0 || maxY != null && compareYmd(v, maxY) > 0 || Boolean(isDateDisabled?.(toIsoDate(v)));
  const clamp = (v) => {
    if (minY && compareYmd(v, minY) < 0) return minY;
    if (maxY && compareYmd(v, maxY) > 0) return maxY;
    return v;
  };
  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };
  Skeleton.useOutsideClick([rootRef], () => close(false), open);
  react$1.useEffect(() => {
    if (disabled && open) {
      focusGrid.current = false;
      setOpen(false);
      return;
    }
    if (!open || !focusGrid.current) return;
    focusGrid.current = false;
    const cell = gridRef.current?.querySelector('[tabindex="0"]');
    cell?.focus();
  });
  const openDialog = () => {
    if (disabled) return;
    setFocused(clamp(selected ?? today));
    focusGrid.current = true;
    setOpen(true);
  };
  const moveFocus = (v) => {
    setFocused(v);
    focusGrid.current = true;
  };
  const choose = (v) => {
    if (disabled || isDisabled(v)) return;
    setSelectedIso(toIsoDate(v));
    close();
  };
  const onGridKey = (e) => {
    let next = null;
    switch (e.key) {
      case "ArrowRight":
        next = addDays(focused, 1);
        break;
      case "ArrowLeft":
        next = addDays(focused, -1);
        break;
      case "ArrowDown":
        next = addDays(focused, 7);
        break;
      case "ArrowUp":
        next = addDays(focused, -7);
        break;
      case "Home":
        next = addDays(focused, -weekdayMon(focused));
        break;
      case "End":
        next = addDays(focused, 6 - weekdayMon(focused));
        break;
      case "PageUp":
        next = addMonths(focused, e.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = addMonths(focused, e.shiftKey ? 12 : 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(focused);
        return;
      default:
        return;
    }
    e.preventDefault();
    moveFocus(clamp(next));
  };
  const onDialogKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === "Tab" && dialogRef.current) {
      const nodes = Array.from(
        dialogRef.current.querySelectorAll('button:not(:disabled), [tabindex="0"]')
      );
      if (!nodes.length) return;
      const firstEl = nodes[0];
      const lastEl = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  };
  const first = { y: focused.y, m: focused.m, d: 1 };
  const lead = weekdayMon(first);
  const dim = daysInMonth(focused.y, focused.m);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = i - lead + 1;
    cells.push(d >= 1 && d <= dim ? { y: focused.y, m: focused.m, d } : null);
  }
  const rows = Array.from({ length: 6 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
  const prevMonthLast = addDays(first, -1);
  const nextMonthFirst = addMonths(first, 1);
  const prevDisabled = minY != null && compareYmd(prevMonthLast, minY) < 0;
  const nextDisabled = maxY != null && compareYmd(nextMonthFirst, maxY) > 0;
  const todayDisabled = isDisabled(today);
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error, required, hideLabel, id, className, children: ({ labelId, ...field }) => /* @__PURE__ */ jsxRuntime.jsxs("div", { ref: rootRef, css: { position: "relative" }, children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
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
          /* @__PURE__ */ jsxRuntime.jsx("span", { id: `${field.id}-value`, css: !selected ? { color: Skeleton.tokens.color.subtle } : void 0, children: selected ? formatRuDate(selected) : placeholder }),
          /* @__PURE__ */ jsxRuntime.jsx(CalendarIcon, { css: { color: Skeleton.tokens.color.pine, flex: "none" } })
        ]
      }
    ),
    name && /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value: selected ? toIsoDate(selected) : "" }),
    open && /* @__PURE__ */ jsxRuntime.jsxs(
      "div",
      {
        ref: dialogRef,
        id: dialogId,
        role: "dialog",
        "aria-modal": "false",
        "aria-labelledby": headingId,
        "data-placement": placement,
        css: dialogCss,
        onKeyDown: onDialogKey,
        children: [
          /* @__PURE__ */ jsxRuntime.jsxs("div", { css: headCss$2, children: [
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                css: navBtnCss,
                "aria-label": "Предыдущий месяц",
                disabled: prevDisabled,
                onClick: () => setFocused(clamp(addMonths(focused, -1))),
                children: /* @__PURE__ */ jsxRuntime.jsx(ChevronLeft, {})
              }
            ),
            /* @__PURE__ */ jsxRuntime.jsxs("h2", { id: headingId, "aria-live": "polite", children: [
              RU_MONTHS[focused.m],
              " ",
              focused.y
            ] }),
            /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                css: navBtnCss,
                "aria-label": "Следующий месяц",
                disabled: nextDisabled,
                onClick: () => setFocused(clamp(addMonths(focused, 1))),
                children: /* @__PURE__ */ jsxRuntime.jsx(ChevronRight, {})
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("table", { ref: gridRef, role: "grid", "aria-labelledby": headingId, css: gridCss, onKeyDown: onGridKey, children: [
            /* @__PURE__ */ jsxRuntime.jsx("thead", { children: /* @__PURE__ */ jsxRuntime.jsx("tr", { children: RU_WEEKDAYS_SHORT.map((w, i) => /* @__PURE__ */ jsxRuntime.jsx("th", { scope: "col", abbr: RU_WEEKDAYS[i], "data-weekend": i >= 5, children: w }, w)) }) }),
            /* @__PURE__ */ jsxRuntime.jsx("tbody", { children: rows.map((row, r) => /* @__PURE__ */ jsxRuntime.jsx("tr", { children: row.map((c, i) => {
              if (!c) return /* @__PURE__ */ jsxRuntime.jsx("td", { role: "gridcell" }, i);
              const isSel = selected != null && compareYmd(c, selected) === 0;
              const isFocus = compareYmd(c, focused) === 0;
              const isToday = compareYmd(c, today) === 0;
              const dis = isDisabled(c);
              return /* @__PURE__ */ jsxRuntime.jsx(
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
                  onClick: () => {
                    if (dis) return;
                    setFocused(c);
                    choose(c);
                  },
                  children: /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", children: c.d })
                },
                i
              );
            }) }, r)) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs("div", { css: footCss$1, children: [
            /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", css: textBtnCss, disabled: todayDisabled, onClick: () => choose(today), children: todayLabel }),
            clearable && /* @__PURE__ */ jsxRuntime.jsx(
              "button",
              {
                type: "button",
                css: textBtnCss,
                disabled: selected == null,
                onClick: () => {
                  setSelectedIso(null);
                  close();
                },
                children: clearLabel
              }
            )
          ] })
        ]
      }
    )
  ] }) });
}
const rowCss$1 = react.css`
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.md};
  color: ${Skeleton.tokens.color.ink};
  line-height: 1.4;
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const boxCss$1 = react.css`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border: 1.5px solid ${Skeleton.tokens.color.lineInput};
  border-radius: ${Skeleton.tokens.radius.xs};
  background: ${Skeleton.tokens.color.surface};
  color: #fff;
  transition: ${Skeleton.transition(["background-color", "border-color", "box-shadow"], "fast")};
  outline: none;

  &[aria-checked='true'],
  &[aria-checked='mixed'] {
    background: ${Skeleton.tokens.color.pine};
    border-color: ${Skeleton.tokens.color.pine};
  }
  &:focus-visible {
    box-shadow: 0 0 0 3px ${Skeleton.tokens.color.focusRing};
    border-color: ${Skeleton.tokens.color.pine};
  }
  &[aria-invalid='true'] {
    border-color: ${Skeleton.tokens.color.coral};
  }
  &[aria-disabled='true'] {
    background: ${Skeleton.tokens.color.disabledBg};
    border-color: ${Skeleton.tokens.color.line};
    color: ${Skeleton.tokens.color.disabledInk};
  }
  svg {
    width: 14px;
    height: 14px;
  }
`;
const descCss$1 = react.css`
  display: block;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.xs};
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
  const [state, setState] = Skeleton.useControllableState(checked, defaultChecked);
  const rootRef = react$1.useRef(null);
  const isDisabled = Skeleton.useFieldsetDisabled(rootRef, disabled);
  const auto = react$1.useId();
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
  return /* @__PURE__ */ jsxRuntime.jsxs("span", { ref: rootRef, css: rowCss$1, className, "data-disabled": isDisabled || void 0, onClick: toggle, children: [
    /* @__PURE__ */ jsxRuntime.jsx(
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
        children: state === "mixed" ? /* @__PURE__ */ jsxRuntime.jsx(MinusIcon, {}) : state ? /* @__PURE__ */ jsxRuntime.jsx(CheckIcon, {}) : null
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs("span", { children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { id: labelId, children: label }),
      description && /* @__PURE__ */ jsxRuntime.jsx("span", { id: descId, css: descCss$1, children: description })
    ] }),
    name && state === true && /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value })
  ] });
}
const rowCss = react.css`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.md};
  color: ${Skeleton.tokens.color.ink};
  cursor: pointer;
  &[data-disabled='true'] {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const trackCss$1 = react.css`
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: ${Skeleton.tokens.radius.pill};
  background: ${Skeleton.tokens.color.lineInput};
  cursor: inherit;
  transition: ${Skeleton.transition("background-color", "base")};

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
    transition: ${Skeleton.transition("transform", "base")};
  }
  &[aria-checked='true'] {
    background: ${Skeleton.tokens.color.pine};
  }
  &[aria-checked='true']::after {
    transform: translateX(16px);
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    background: ${Skeleton.tokens.color.disabledBg};
  }
  &:disabled::after {
    box-shadow: none;
    background: ${Skeleton.tokens.color.surfaceSoft};
  }
  &:disabled[aria-checked='true'] {
    background: #a9bcb5;
  }
`;
const descCss = react.css`
  display: block;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.xs};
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
  const [on, setOn] = Skeleton.useControllableState(checked, defaultChecked, onChange);
  const rootRef = react$1.useRef(null);
  const isDisabled = Skeleton.useFieldsetDisabled(rootRef, disabled);
  const auto = react$1.useId();
  const switchId = id ?? `rs-${auto}`;
  const labelId = `${switchId}-label`;
  const descId = description ? `${switchId}-desc` : void 0;
  const small = size === "sm" ? react.css`
        width: 32px;
        height: 20px;
        &::after {
          width: 14px;
          height: 14px;
        }
        &[aria-checked='true']::after {
          transform: translateX(12px);
        }
      ` : null;
  return /* @__PURE__ */ jsxRuntime.jsxs("span", { ref: rootRef, css: rowCss, className, "data-disabled": isDisabled || void 0, children: [
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        id: switchId,
        type: "button",
        role: "switch",
        "aria-checked": on,
        "aria-labelledby": labelId,
        "aria-describedby": descId,
        disabled: isDisabled,
        css: [trackCss$1, small],
        onClick: () => !isDisabled && setOn(!on)
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsxs("span", { onClick: () => !isDisabled && setOn(!on), children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { id: labelId, children: label }),
      description && /* @__PURE__ */ jsxRuntime.jsx("span", { id: descId, css: descCss, children: description })
    ] }),
    name && /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value: on ? "on" : "off" })
  ] });
}
const boxCss = react.css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: ${Skeleton.tokens.control.heightMd};
  padding: 5px 8px;
  cursor: text;
`;
const tagCss = react.css`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  overflow-wrap: anywhere;
  max-width: 100%;
  padding: 3px 4px 3px 10px;
  border-radius: ${Skeleton.tokens.radius.pill};
  background: ${Skeleton.tokens.color.pineSoft};
  color: ${Skeleton.tokens.color.pine};
  font-size: ${Skeleton.tokens.font.size.sm};
  font-weight: ${Skeleton.tokens.font.weight.medium};
  line-height: 1.3;
  animation: replica-tag-in ${"160ms"} cubic-bezier(0.2, 0, 0, 1);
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
const removeCss = react.css`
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
  transition: ${Skeleton.transition("background-color", "fast")};
  &:hover:not(:disabled) {
    background: rgba(16, 63, 54, 0.12);
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 0;
  }
  svg {
    width: 12px;
    height: 12px;
  }
`;
const inputCss = react.css`
  flex: 1 0 120px;
  min-width: 80px;
  padding: 4px 2px;
  border: 0;
  outline: none;
  background: transparent;
  color: ${Skeleton.tokens.color.ink};
  font: inherit;
  font-size: ${Skeleton.tokens.font.size.md};
  @media (max-width: 900px), (pointer: coarse) { min-height: 44px; font-size: 16px; }
  &::placeholder {
    color: ${Skeleton.tokens.color.subtle};
  }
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
  const [tags, setTags] = Skeleton.useControllableState(value, defaultValue, onChange);
  const [draft, setDraft] = react$1.useState("");
  const [localError, setLocalError] = react$1.useState(null);
  const [focused, setFocused] = react$1.useState(false);
  const rootRef = react$1.useRef(null);
  const inputRef = react$1.useRef(null);
  const isDisabled = Skeleton.useFieldsetDisabled(rootRef, disabled);
  const add = (raw) => {
    if (isDisabled) return null;
    let next = [...tags];
    let err = null;
    for (const r of raw) {
      const tag = r.trim();
      if (!tag) continue;
      if (max != null && next.length >= max) {
        err = `Не больше ${max}`;
        break;
      }
      if (!allowDuplicates && next.some((x) => x.toLowerCase() === tag.toLowerCase())) continue;
      const v = validate?.(tag) ?? null;
      if (v) {
        err = v;
        continue;
      }
      next = [...next, tag];
    }
    setLocalError(err);
    if (next.length !== tags.length) setTags(next);
    return err;
  };
  const removeAt = (i) => {
    if (isDisabled) return;
    setTags(tags.filter((_, k) => k !== i));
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
      const err = add([draft]);
      if (!err) setDraft("");
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      e.preventDefault();
      setTags(tags.slice(0, -1));
    }
  };
  const onPaste = (e) => {
    const text = e.clipboardData.getData("text");
    if (!/[,;\n]/.test(text)) return;
    e.preventDefault();
    add(text.split(/[,;\n]/));
  };
  const shownError = error ?? localError ?? void 0;
  return /* @__PURE__ */ jsxRuntime.jsx(FormField, { label, hint, error: shownError, required, hideLabel, id, className, children: ({ labelId: _l, ...field }) => /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      ref: rootRef,
      css: [controlCss, boxCss],
      "data-focus-within": focused,
      "aria-disabled": isDisabled || void 0,
      "aria-invalid": field["aria-invalid"],
      onClick: () => !isDisabled && inputRef.current?.focus(),
      children: [
        tags.length > 0 && /* @__PURE__ */ jsxRuntime.jsx("ul", { "aria-label": "Добавлено", css: { display: "contents", listStyle: "none", margin: 0, padding: 0 }, children: tags.map((tag, i) => /* @__PURE__ */ jsxRuntime.jsxs("li", { css: tagCss, children: [
          /* @__PURE__ */ jsxRuntime.jsx("span", { children: tag }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "button",
            {
              type: "button",
              css: removeCss,
              "aria-label": removeLabel(tag),
              disabled: isDisabled,
              onClick: (e) => {
                e.stopPropagation();
                removeAt(i);
              },
              children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, {})
            }
          )
        ] }, `${tag}-${i}`)) }),
        /* @__PURE__ */ jsxRuntime.jsx(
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
        name && tags.map((tag, i) => /* @__PURE__ */ jsxRuntime.jsx("input", { type: "hidden", name, value: tag }, i))
      ]
    }
  ) });
}
const indeterminate = react.keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(150%); }
`;
const rootCss$1 = react.css`
  display: grid;
  min-width: 0;
  gap: 10px;
  font-family: ${Skeleton.tokens.font.sans};
`;
const headCss$1 = react.css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  color: ${Skeleton.tokens.color.ink};
  font-size: ${Skeleton.tokens.font.size.sm};
  font-weight: ${Skeleton.tokens.font.weight.medium};
  span[aria-hidden] {
    margin-inline-start: auto;
    color: ${Skeleton.tokens.color.pine};
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
`;
const trackCss = react.css`
  position: relative;
  overflow: hidden;
  border-radius: ${Skeleton.tokens.radius.pill};
  background: ${Skeleton.tokens.color.track};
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
const fillCss = react.css`
  height: 100%;
  border-radius: inherit;
  transform-origin: left center;
  transition: ${Skeleton.transition(["transform", "background-color"], "slow")};
  background-image: linear-gradient(90deg, transparent, rgb(255 255 255 / 13%));
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;
const toneColor = {
  pine: Skeleton.tokens.color.pine,
  amber: Skeleton.tokens.color.amber,
  coral: Skeleton.tokens.color.coral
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
  const labelId = `rp-${react$1.useId()}`;
  const showHead = !hideLabel && Boolean(label || text);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { css: rootCss$1, className, "data-tone": resolvedTone, children: [
    showHead && /* @__PURE__ */ jsxRuntime.jsxs("div", { css: headCss$1, children: [
      /* @__PURE__ */ jsxRuntime.jsx("span", { id: labelId, children: label }),
      text && /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", children: text })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(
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
        children: determinate ? /* @__PURE__ */ jsxRuntime.jsx("div", { css: fillCss, style: { transform: `scaleX(${pct / 100})`, backgroundColor: toneColor[resolvedTone] } }) : /* @__PURE__ */ jsxRuntime.jsx(
          "div",
          {
            css: [fillCss, react.css`
              width: 40%;
              background-color: ${Skeleton.tokens.color.pine};
              animation: ${indeterminate} 1.2s ease-in-out infinite alternate;
            `]
          }
        )
      }
    )
  ] });
}
function ProgressBar(props) {
  return /* @__PURE__ */ jsxRuntime.jsx(Bar, { ...props, role: "progressbar", tone: props.tone ?? "pine" });
}
function Meter(props) {
  return /* @__PURE__ */ jsxRuntime.jsx(Bar, { ...props, role: "meter" });
}
const rootCss = react.css`
  font-family: ${Skeleton.tokens.font.sans};
  &[data-variant='card'] {
    border: 1px solid ${Skeleton.tokens.color.line};
    border-radius: ${Skeleton.tokens.radius.md};
    background: ${Skeleton.tokens.color.surface};
  }
`;
const buttonCss = react.css`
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
  color: ${Skeleton.tokens.color.ink};
  font: inherit;
  font-size: ${Skeleton.tokens.font.size.md};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  text-align: left;
  cursor: pointer;
  &:hover:not(:disabled) {
    color: ${Skeleton.tokens.color.pine};
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 2px;
  }
  &:disabled {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
  svg {
    flex: none;
    color: ${Skeleton.tokens.color.muted};
    transition: ${Skeleton.transition("transform", "base")};
  }
  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`;
const panelCss$2 = react.css`
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows ${"240ms"} cubic-bezier(0.2, 0, 0, 1),
    visibility 0s linear 240ms;
  &[data-open='true'] {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows ${"240ms"} cubic-bezier(0.2, 0, 0, 1),
      visibility 0s linear 0s;
  }
  & > div {
    min-height: 0;
    overflow: hidden;
  }
`;
const innerCss = react.css`
  padding: 0 14px 14px;
  color: ${Skeleton.tokens.color.ink};
  font-size: ${Skeleton.tokens.font.size.md};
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
  const [isOpen, setOpen] = Skeleton.useControllableState(open, defaultOpen, onOpenChange);
  const uid = react$1.useId();
  const panelId = `${uid}-panel`;
  const panelRef = react$1.useRef(null);
  react$1.useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (isOpen) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [isOpen]);
  const buttonId = `${uid}-button`;
  const button = /* @__PURE__ */ jsxRuntime.jsxs(
    "button",
    {
      id: buttonId,
      type: "button",
      "aria-expanded": isOpen,
      "aria-controls": panelId,
      disabled,
      css: buttonCss,
      onClick: () => setOpen(!isOpen),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { children: summary }),
        /* @__PURE__ */ jsxRuntime.jsx(ChevronDown, {})
      ]
    }
  );
  const Heading = headingLevel ? `h${headingLevel}` : null;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { css: rootCss, className, "data-variant": variant, children: [
    Heading ? /* @__PURE__ */ jsxRuntime.jsx(Heading, { css: { margin: 0, font: "inherit" }, children: button }) : button,
    /* @__PURE__ */ jsxRuntime.jsx("div", { id: panelId, role: "region", "aria-labelledby": buttonId, "data-open": isOpen, css: panelCss$2, ref: panelRef, children: /* @__PURE__ */ jsxRuntime.jsx("div", { children: /* @__PURE__ */ jsxRuntime.jsx("div", { css: [innerCss, variant === "plain" && { padding: "0 0 8px" }], children }) }) })
  ] });
}
const listCss = react.css`
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid ${Skeleton.tokens.color.line};
  scrollbar-width: none;
`;
const tabCss = react.css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: ${Skeleton.tokens.color.muted};
  font-family: ${Skeleton.tokens.font.sans};
  font-size: ${Skeleton.tokens.font.size.md};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  cursor: pointer;
  transition: ${Skeleton.transition("color", "fast")};

  &::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${Skeleton.tokens.color.pine};
    transform: scaleX(0);
    transition: ${Skeleton.transition("transform", "base")};
  }
  &:hover:not(:disabled) {
    color: ${Skeleton.tokens.color.ink};
  }
  &[aria-selected='true'] {
    color: ${Skeleton.tokens.color.pine};
  }
  &[aria-selected='true']::after {
    transform: scaleX(1);
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: -2px;
    border-radius: ${Skeleton.tokens.radius.xs};
  }
  &:disabled {
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const badgeCss = react.css`
  padding: 1px 7px;
  border-radius: ${Skeleton.tokens.radius.pill};
  background: ${Skeleton.tokens.color.pineSoft};
  color: ${Skeleton.tokens.color.pine};
  font-size: ${Skeleton.tokens.font.size.xs};
`;
const panelCss$1 = react.css`
  padding-top: 16px;
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 2px;
    border-radius: ${Skeleton.tokens.radius.xs};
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
  const [current, setCurrent] = Skeleton.useControllableState(value, defaultValue ?? firstEnabled, (v) => {
    if (v !== void 0) onChange?.(v);
  });
  const uid = react$1.useId();
  const refs = react$1.useRef([]);
  const tabId = (i) => `${uid}-tab-${i}`;
  const panelId = (i) => `${uid}-panel-${i}`;
  const tabbableValue = items.some((i) => i.value === current && !i.disabled) ? current : firstEnabled;
  const focusAt = (i) => {
    if (!items[i] || items[i].disabled) return;
    refs.current[i]?.focus();
    if (activation === "automatic") setCurrent(items[i].value);
  };
  const nextEnabled = (from, dir) => {
    const n = items.length;
    for (let k = 1; k <= n; k++) {
      const i = ((from + dir * k) % n + n) % n;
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
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className, children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { role: "tablist", "aria-label": ariaLabel, css: listCss, children: items.map((item, i) => {
      const selected = item.value === current;
      return /* @__PURE__ */ jsxRuntime.jsxs(
        "button",
        {
          ref: (el) => {
            refs.current[i] = el;
          },
          id: tabId(i),
          type: "button",
          role: "tab",
          "aria-selected": selected,
          "aria-controls": panelId(i),
          tabIndex: !item.disabled && item.value === tabbableValue ? 0 : -1,
          disabled: item.disabled,
          css: tabCss,
          onClick: () => setCurrent(item.value),
          onKeyDown: (e) => onKeyDown(e, i),
          children: [
            item.label,
            item.badge != null && /* @__PURE__ */ jsxRuntime.jsx("span", { css: badgeCss, children: item.badge })
          ]
        },
        item.value
      );
    }) }),
    items.map((item, i) => {
      const selected = item.value === current;
      if (!selected && !keepMounted) return null;
      return /* @__PURE__ */ jsxRuntime.jsx("div", { id: panelId(i), role: "tabpanel", "aria-labelledby": tabId(i), tabIndex: 0, hidden: !selected, css: panelCss$1, children: item.content }, item.value);
    })
  ] });
}
const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
const fade = react.keyframes`from { opacity: 0; }`;
const rise = react.keyframes`from { opacity: 0; transform: translateY(12px) scale(0.98); }`;
const backdropCss = react.css`
  position: fixed;
  inset: 0;
  z-index: ${Skeleton.tokens.z.dialog};
  display: grid;
  place-items: center;
  padding: 16px;
  background: ${Skeleton.tokens.color.overlay};
  animation: ${fade} ${Skeleton.motion.base} ${Skeleton.motion.easing};
`;
const panelCss = react.css`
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
  border-radius: ${Skeleton.tokens.radius.xl};
  background: ${Skeleton.tokens.color.surface};
  box-shadow: ${Skeleton.tokens.shadow.popover};
  font-family: ${Skeleton.tokens.font.sans};
  color: ${Skeleton.tokens.color.ink};
  animation: ${rise} ${Skeleton.motion.slow} ${Skeleton.motion.easing};
  &:focus {
    outline: none;
  }
`;
const headCss = react.css`
  padding: 20px 56px 0 22px;
  h2 {
    margin: 0;
    color: ${Skeleton.tokens.color.heading};
    font-size: ${Skeleton.tokens.font.size.lg};
    font-weight: ${Skeleton.tokens.font.weight.semibold};
    letter-spacing: -0.02em;
  }
  p {
    margin: 6px 0 0;
    color: ${Skeleton.tokens.color.muted};
    font-size: ${Skeleton.tokens.font.size.md};
  }
`;
const bodyCss = react.css`
  padding: 16px 22px;
  overflow-y: auto;
`;
const footCss = react.css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 22px 18px;
  border-top: 1px solid ${Skeleton.tokens.color.line};
  @media (max-width: 480px) {
    > button { flex: 1 1 100%; min-width: 0; white-space: normal; }
  }
`;
const closeCss = react.css`
  position: absolute;
  top: 8px;
  right: 8px;
`;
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
  closeLabel = "Закрыть"
}) {
  const uid = react$1.useId();
  const titleId = `${uid}-title`;
  const descId = description ? `${uid}-desc` : void 0;
  const panelRef = react$1.useRef(null);
  const onCloseRef = react$1.useRef(onClose);
  onCloseRef.current = onClose;
  react$1.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const panel = panelRef.current;
    const target = initialFocusRef?.current ?? panel?.querySelector("[data-autofocus]") ?? panel?.querySelector("[data-dialog-body]")?.querySelector(FOCUSABLE) ?? panel?.querySelector(FOCUSABLE) ?? panel;
    target?.focus();
    const { body } = document;
    const prevOverflow = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    const widthBeforeLock = document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    const delta = document.documentElement.clientWidth - widthBeforeLock;
    if (delta > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight || "0") + delta}px`;
    const onKey = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const nodes = Array.from(panel.querySelectorAll(FOCUSABLE));
      if (!nodes.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPadding;
      if (previous && typeof previous.focus === "function") previous.focus();
    };
  }, [open]);
  if (!open || typeof document === "undefined") return null;
  return reactDom.createPortal(
    /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        css: backdropCss,
        onMouseDown: (e) => {
          if (closeOnBackdrop && e.target === e.currentTarget) onClose();
        },
        children: /* @__PURE__ */ jsxRuntime.jsxs(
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
              /* @__PURE__ */ jsxRuntime.jsxs("div", { css: headCss, children: [
                /* @__PURE__ */ jsxRuntime.jsx("h2", { id: titleId, children: title }),
                description && /* @__PURE__ */ jsxRuntime.jsx("p", { id: descId, children: description })
              ] }),
              /* @__PURE__ */ jsxRuntime.jsx(Skeleton.IconButton, { css: closeCss, "aria-label": closeLabel, onClick: onClose, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, {}) }),
              children != null && /* @__PURE__ */ jsxRuntime.jsx("div", { css: bodyCss, "data-dialog-body": "", children }),
              footer && /* @__PURE__ */ jsxRuntime.jsx("div", { css: footCss, children: footer })
            ]
          }
        )
      }
    ),
    document.body
  );
}
function ConfirmDialog({ confirmLabel, cancelLabel = "Отмена", onConfirm, disabled, ...props }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    Dialog,
    {
      ...props,
      role: "alertdialog",
      footer: /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
        /* @__PURE__ */ jsxRuntime.jsx(Skeleton.Button, { "data-autofocus": true, variant: "secondary", onClick: props.onClose, children: cancelLabel }),
        /* @__PURE__ */ jsxRuntime.jsx(Skeleton.Button, { variant: "danger", disabled, onClick: onConfirm, children: confirmLabel })
      ] })
    }
  );
}
const ToastContext = react$1.createContext(null);
const slide = react.keyframes`from { opacity: 0; transform: translateY(8px); }`;
const regionCss = react.css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: ${Skeleton.tokens.z.toast};
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(380px, calc(100vw - 32px));
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
`;
const toastCss = react.css`
  position: relative;
  display: grid;
  grid-template-columns: 4px 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 12px 12px 12px 0;
  overflow: hidden;
  border: 1px solid ${Skeleton.tokens.color.line};
  border-radius: ${Skeleton.tokens.radius.md};
  background: ${Skeleton.tokens.color.surface};
  box-shadow: ${Skeleton.tokens.shadow.popover};
  font-family: ${Skeleton.tokens.font.sans};
  color: ${Skeleton.tokens.color.ink};
  pointer-events: auto;
  animation: ${slide} ${Skeleton.motion.base} ${Skeleton.motion.easing};
  strong {
    display: block;
    font-size: ${Skeleton.tokens.font.size.md};
    font-weight: ${Skeleton.tokens.font.weight.semibold};
  }
  p {
    margin: 2px 0 0;
    color: ${Skeleton.tokens.color.muted};
    font-size: ${Skeleton.tokens.font.size.sm};
  }
`;
const stripe = {
  info: Skeleton.tokens.color.pine,
  success: Skeleton.tokens.color.success,
  warning: Skeleton.tokens.color.amber,
  error: Skeleton.tokens.color.coral
};
const iconBtnCss = react.css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${Skeleton.tokens.radius.xs};
  background: transparent;
  color: ${Skeleton.tokens.color.muted};
  cursor: pointer;
  &:hover {
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
  }
`;
const actionCss = react.css`
  margin-top: 8px;
  padding: 4px 10px;
  border: 1px solid ${Skeleton.tokens.color.lineStrong};
  border-radius: ${Skeleton.tokens.radius.pill};
  background: transparent;
  color: ${Skeleton.tokens.color.pine};
  font: inherit;
  font-size: ${Skeleton.tokens.font.size.xs};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid ${Skeleton.tokens.color.pine};
    outline-offset: 2px;
  }
`;
function ToastView({ item, onDismiss }) {
  const [paused, setPaused] = react$1.useState(false);
  const remaining = react$1.useRef(item.duration);
  const startedAt = react$1.useRef(Date.now());
  react$1.useEffect(() => {
    if (!item.duration || paused) return;
    startedAt.current = Date.now();
    const timer = setTimeout(onDismiss, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, item.duration, onDismiss]);
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "li",
    {
      css: toastCss,
      role: item.tone === "error" ? "alert" : "status",
      "aria-atomic": "true",
      "data-tone": item.tone,
      onMouseEnter: () => setPaused(true),
      onMouseLeave: () => setPaused(false),
      onFocus: () => setPaused(true),
      onBlur: () => setPaused(false),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", css: { alignSelf: "stretch", background: stripe[item.tone], margin: "-12px 0" } }),
        /* @__PURE__ */ jsxRuntime.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntime.jsx("strong", { children: item.title }),
          item.description && /* @__PURE__ */ jsxRuntime.jsx("p", { children: item.description }),
          item.action && /* @__PURE__ */ jsxRuntime.jsx(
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
        /* @__PURE__ */ jsxRuntime.jsx("button", { type: "button", css: iconBtnCss, "aria-label": "Закрыть уведомление", onClick: onDismiss, children: /* @__PURE__ */ jsxRuntime.jsx(CloseIcon, {}) })
      ]
    }
  );
}
function ToastProvider({ children, limit = 4 }) {
  const [items, setItems] = react$1.useState([]);
  const counter = react$1.useRef(0);
  const dismiss = react$1.useCallback((id) => setItems((list) => list.filter((x) => x.id !== id)), []);
  const show = react$1.useCallback(
    (o) => {
      const id = o.id ?? `toast-${++counter.current}`;
      const tone = o.tone ?? "info";
      const item = { ...o, id, tone, duration: o.duration ?? (tone === "error" ? 8e3 : 5e3) };
      setItems((list) => [...list.filter((x) => x.id !== id), item].slice(-limit));
      return id;
    },
    [limit]
  );
  const api = react$1.useMemo(
    () => ({
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: "success" }),
      error: (title, description) => show({ title, description, tone: "error" }),
      info: (title, description) => show({ title, description, tone: "info" })
    }),
    [show, dismiss]
  );
  const dismissers = react$1.useRef(/* @__PURE__ */ new Map());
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
  return /* @__PURE__ */ jsxRuntime.jsxs(ToastContext.Provider, { value: api, children: [
    children,
    typeof document !== "undefined" && reactDom.createPortal(
      /* @__PURE__ */ jsxRuntime.jsx("ol", { css: regionCss, "aria-label": "Уведомления", children: items.map((item) => /* @__PURE__ */ jsxRuntime.jsx(ToastView, { item, onDismiss: getDismiss(item.id) }, item.id)) }),
      document.body
    )
  ] });
}
function useToast() {
  const ctx = react$1.useContext(ToastContext);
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
const zoneCss = react.css`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 24px 16px;
  border: 1.5px dashed ${Skeleton.tokens.color.lineInput};
  border-radius: ${Skeleton.tokens.radius.lg};
  background: ${Skeleton.tokens.color.surfaceSoft};
  font-family: ${Skeleton.tokens.font.sans};
  text-align: center;
  cursor: pointer;
  transition: ${Skeleton.transition(["border-color", "background-color"], "fast")};

  &:hover:not([data-disabled='true']) {
    border-color: ${Skeleton.tokens.color.pine};
  }
  &[data-dragging='true'] {
    border-color: ${Skeleton.tokens.color.pine};
    background: ${Skeleton.tokens.color.pineSoft};
  }
  &[data-invalid='true'] {
    border-color: ${Skeleton.tokens.color.coral};
  }
  &[data-disabled='true'] {
    background: ${Skeleton.tokens.color.disabledBg};
    border-color: ${Skeleton.tokens.color.line};
    color: ${Skeleton.tokens.color.disabledInk};
    cursor: not-allowed;
  }
`;
const titleCss = react.css`
  margin: 0;
  color: ${Skeleton.tokens.color.ink};
  font-size: ${Skeleton.tokens.font.size.md};
  font-weight: ${Skeleton.tokens.font.weight.semibold};
`;
const smallCss = react.css`
  margin: 0;
  color: ${Skeleton.tokens.color.muted};
  font-size: ${Skeleton.tokens.font.size.xs};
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
  const auto = react$1.useId();
  const baseId = id ?? `rdz-${auto}`;
  const rootRef = react$1.useRef(null);
  const inputRef = react$1.useRef(null);
  const [dragging, setDragging] = react$1.useState(false);
  const depth = react$1.useRef(0);
  const busy = typeof progress === "number";
  const inactive = Skeleton.useFieldsetDisabled(rootRef, disabled) || busy;
  const autoHint = [
    accept ? `Форматы: ${accept.split(",").map((s) => s.trim()).join(", ")}` : null,
    maxSize ? `до ${formatBytes(maxSize)}` : null
  ].filter(Boolean).join(", ");
  const hintText = hint ?? (autoHint || null);
  const hintId = hintText ? `${baseId}-hint` : void 0;
  const errorId = error ? `${baseId}-error` : void 0;
  const handle = (list) => {
    if (!list || inactive) return;
    const files = Array.from(list);
    const accepted = [];
    const rejected = [];
    files.forEach((file, i) => {
      if (!multiple && i > 0) rejected.push({ file, reason: "count", message: "Можно загрузить только один файл" });
      else if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type", message: `Формат файла «${file.name}» не поддерживается` });
      else if (maxSize != null && file.size > maxSize)
        rejected.push({ file, reason: "size", message: `Файл «${file.name}» больше ${formatBytes(maxSize)}` });
      else accepted.push(file);
    });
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
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { ref: rootRef, className, css: { display: "grid", gap: 6 }, children: [
    /* @__PURE__ */ jsxRuntime.jsxs(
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
          /* @__PURE__ */ jsxRuntime.jsx("span", { "aria-hidden": "true", css: { color: Skeleton.tokens.color.pine, display: "inline-flex" }, children: /* @__PURE__ */ jsxRuntime.jsx(UploadIcon, { width: 22, height: 22 }) }),
          /* @__PURE__ */ jsxRuntime.jsx("p", { id: `${baseId}-label`, css: titleCss, children: dragging ? dropLabel : label }),
          hintText && /* @__PURE__ */ jsxRuntime.jsx("p", { id: hintId, css: smallCss, children: hintText }),
          /* @__PURE__ */ jsxRuntime.jsx(
            Skeleton.Button,
            {
              variant: "secondary",
              size: "sm",
              css: { "@media (max-width: 900px), (pointer: coarse)": { minHeight: 44 } },
              disabled: inactive,
              "aria-describedby": Skeleton.joinIds(errorId, hintId),
              onClick: () => inputRef.current?.click(),
              children: buttonLabel
            }
          ),
          status && /* @__PURE__ */ jsxRuntime.jsx("p", { css: smallCss, "aria-live": "polite", children: status }),
          /* @__PURE__ */ jsxRuntime.jsx(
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
    busy && /* @__PURE__ */ jsxRuntime.jsx(ProgressBar, { value: progress, label: progressLabel }),
    error && /* @__PURE__ */ jsxRuntime.jsx("p", { id: errorId, role: "alert", css: [smallCss, { color: Skeleton.tokens.color.coral, fontWeight: Skeleton.tokens.font.weight.medium }], children: error })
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
exports.Button = Skeleton.Button;
exports.ButtonBase = Skeleton.ButtonBase;
exports.EmptyState = Skeleton.EmptyState;
exports.ErrorState = Skeleton.ErrorState;
exports.IconButton = Skeleton.IconButton;
exports.Skeleton = Skeleton.Skeleton;
exports.Spinner = Skeleton.Spinner;
exports.focusRing = Skeleton.focusRing;
exports.motion = Skeleton.motion;
exports.reducedMotionCss = Skeleton.reducedMotionCss;
exports.tokens = Skeleton.tokens;
exports.transition = Skeleton.transition;
exports.useControllableState = Skeleton.useControllableState;
exports.ActionPill = ActionPill;
exports.Checkbox = Checkbox;
exports.Combobox = Combobox;
exports.ConfirmDialog = ConfirmDialog;
exports.DatePicker = DatePicker;
exports.Dialog = Dialog;
exports.Disclosure = Disclosure;
exports.FileDropzone = FileDropzone;
exports.FormField = FormField;
exports.Meter = Meter;
exports.PasswordField = PasswordField;
exports.ProgressBar = ProgressBar;
exports.ReplicaGlobalStyles = ReplicaGlobalStyles;
exports.ReplicaMark = ReplicaMark;
exports.SearchField = SearchField;
exports.Select = Select;
exports.Switch = Switch;
exports.Tabs = Tabs;
exports.TagInput = TagInput;
exports.TextArea = TextArea;
exports.TextField = TextField;
exports.ToastProvider = ToastProvider;
exports.defaultComboboxFilter = defaultComboboxFilter;
exports.formatBytes = formatBytes;
exports.formatRuDate = formatRuDate;
exports.formatUtcOffset = formatUtcOffset;
exports.getLocalTimeZone = getLocalTimeZone;
exports.getTimeZoneOptions = getTimeZoneOptions;
exports.matchesAccept = matchesAccept;
exports.parseIsoDate = parseIsoDate;
exports.timeZoneOffsetMinutes = timeZoneOffsetMinutes;
exports.toIsoDate = toIsoDate;
exports.toneForPercent = toneForPercent;
exports.useToast = useToast;
//# sourceMappingURL=index.cjs.map
