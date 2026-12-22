/** Палитра, радиусы, тени и шрифты — из theme.tsx / Screen.styles.ts meetings-followup и meetings-protocol. */
export declare const tokens: {
    readonly color: {
        readonly pine: "#103f36";
        readonly pineHover: "#185448";
        readonly pineDeep: "#0a2b25";
        readonly pineSoft: "#e7efe9";
        readonly lime: "#d8f6a2";
        readonly bg: "#f4f6f2";
        readonly surface: "#ffffff";
        readonly surfaceSoft: "#fafbf8";
        readonly ink: "#172e29";
        readonly heading: "#132c26";
        readonly muted: "#526961";
        readonly subtle: "#7c948b";
        readonly coral: "#c94a3d";
        readonly coralHover: "#b23e32";
        readonly coralSoft: "#fbecea";
        readonly amber: "#c8841d";
        readonly amberSoft: "#fbf1df";
        readonly success: "#2f7d4f";
        readonly line: "rgba(16, 63, 54, 0.10)";
        readonly lineStrong: "rgba(16, 63, 54, 0.18)";
        readonly lineInput: "rgba(16, 63, 54, 0.28)";
        readonly track: "#e4ebe5";
        readonly disabledBg: "#eef1ec";
        readonly disabledInk: "#8a9a94";
        readonly focusRing: "rgba(16, 63, 54, 0.32)";
        readonly overlay: "rgba(10, 43, 37, 0.42)";
    };
    readonly radius: {
        readonly xs: "6px";
        readonly sm: "10px";
        readonly md: "12px";
        readonly lg: "15px";
        readonly xl: "18px";
        readonly pill: "999px";
    };
    readonly shadow: {
        readonly sm: "0 1px 2px rgba(16, 63, 54, 0.04), 0 6px 18px -6px rgba(16, 63, 54, 0.07)";
        readonly md: "0 1px 2px rgba(16, 63, 54, 0.04), 0 10px 26px -10px rgba(16, 63, 54, 0.09)";
        readonly hover: "0 2px 6px rgba(16, 63, 54, 0.06), 0 12px 28px -10px rgba(16, 63, 54, 0.14)";
        readonly popover: "0 2px 6px rgba(16, 63, 54, 0.08), 0 18px 40px -12px rgba(16, 63, 54, 0.22)";
    };
    readonly font: {
        readonly sans: "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, Roboto, Arial, sans-serif";
        readonly pageTitle: "clamp(26px, 2.5vw, 32px)";
        readonly serif: "Georgia, \"Times New Roman\", serif";
        readonly size: {
            readonly xs: "12px";
            readonly sm: "13px";
            readonly md: "14px";
            readonly base: "15px";
            readonly lg: "17px";
            readonly xl: "20px";
        };
        readonly weight: {
            readonly regular: 400;
            readonly medium: 550;
            readonly semibold: 650;
            readonly bold: 700;
        };
    };
    readonly control: {
        readonly heightSm: "32px";
        readonly heightMd: "40px";
    };
    readonly z: {
        readonly popover: 1000;
        readonly dialog: 1100;
        readonly toast: 1200;
    };
};
export type Tokens = typeof tokens;
/** Длительности переходов (press 80 мс, hover 120 мс, route 180 мс, fast/base/slow 160/240/320 мс) и общий easing. */
export declare const motion: {
    readonly press: "80ms";
    readonly hover: "120ms";
    readonly route: "180ms";
    readonly fast: "160ms";
    readonly base: "240ms";
    readonly slow: "320ms";
    readonly ms: {
        readonly fast: 160;
        readonly base: 240;
        readonly slow: 320;
    };
    readonly easing: "cubic-bezier(0.2, 0, 0, 1)";
};
export type Motion = typeof motion;
/** Хелпер: `transition('opacity', 'fast')` → "opacity 160ms cubic-bezier(...)". */
export declare function transition(props: string | string[], speed?: 'press' | 'hover' | 'route' | 'fast' | 'base' | 'slow'): string;
/** Глобально отключает движение при `prefers-reduced-motion: reduce`. */
export declare const reducedMotionCss: import("@emotion/utils").SerializedStyles;
export declare const focusRing: import("@emotion/utils").SerializedStyles;
/** Базовая палитра MFE, производная строго от `tokens.color`. */
export declare const mfePalette: {
    readonly pine: "#103f36";
    readonly pineHover: "#185448";
    readonly pineDeep: "#0a2b25";
    readonly pineSoft: "#e7efe9";
    readonly lime: "#d8f6a2";
    readonly bg: "#f4f6f2";
    readonly surface: "#ffffff";
    readonly surfaceSoft: "#fafbf8";
    readonly ink: "#172e29";
    readonly heading: "#132c26";
    readonly muted: "#526961";
    readonly subtle: "#7c948b";
    readonly coral: "#c94a3d";
    readonly coralHover: "#b23e32";
    readonly coralSoft: "#fbecea";
    readonly amber: "#c8841d";
    readonly amberSoft: "#fbf1df";
    readonly success: "#2f7d4f";
    readonly line: "rgba(16, 63, 54, 0.10)";
    readonly lineStrong: "rgba(16, 63, 54, 0.18)";
    readonly lineInput: "rgba(16, 63, 54, 0.28)";
    readonly track: "#e4ebe5";
    readonly disabledBg: "#eef1ec";
    readonly disabledInk: "#8a9a94";
    readonly focusRing: "rgba(16, 63, 54, 0.32)";
    readonly overlay: "rgba(10, 43, 37, 0.42)";
};
export type MfePalette = typeof mfePalette;
export interface MfeThemeOverrides<C extends Record<string, string> = Record<string, string>, R extends Record<string, string> = Record<string, string>, S extends Record<string, string> = Record<string, string>, F extends Record<string, string> = Record<string, string>> {
    colors?: Partial<Record<keyof MfePalette, string>> & C;
    radii?: Partial<Record<keyof Tokens['radius'], string>> & R;
    shadows?: Partial<Record<keyof Tokens['shadow'], string>> & S;
    fonts?: Partial<{
        sans: string;
        serif: string;
        pageTitle: string;
    }> & F;
}
/** Собирает тему MFE из токенов `@replica/ui` (без дублирования hex-палитр). */
export declare function createMfeThemePalette<C extends Record<string, string> = Record<never, never>, R extends Record<string, string> = Record<never, never>, S extends Record<string, string> = Record<never, never>, F extends Record<string, string> = Record<never, never>>(overrides?: MfeThemeOverrides<C, R, S, F>): Record<"pine" | "pineHover" | "pineDeep" | "pineSoft" | "lime" | "bg" | "surface" | "surfaceSoft" | "ink" | "heading" | "muted" | "subtle" | "coral" | "coralHover" | "coralSoft" | "amber" | "amberSoft" | "success" | "line" | "lineStrong" | "lineInput" | "track" | "disabledBg" | "disabledInk" | "focusRing" | "overlay", string> & C & {
    colors: Record<"pine" | "pineHover" | "pineDeep" | "pineSoft" | "lime" | "bg" | "surface" | "surfaceSoft" | "ink" | "heading" | "muted" | "subtle" | "coral" | "coralHover" | "coralSoft" | "amber" | "amberSoft" | "success" | "line" | "lineStrong" | "lineInput" | "track" | "disabledBg" | "disabledInk" | "focusRing" | "overlay", string> & C;
    radii: Record<"xs" | "sm" | "md" | "lg" | "xl" | "pill", string> & R;
    shadows: Record<"hover" | "sm" | "md" | "popover", string> & S;
    fonts: {
        sans: string;
        serif: string;
        pageTitle: string;
    } & F;
    fontFamily: string;
    serifFamily: string;
};
export type MfeThemePalette = ReturnType<typeof createMfeThemePalette>;
