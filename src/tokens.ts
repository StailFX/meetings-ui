import { css } from '@emotion/react';

/** Палитра, радиусы, тени и шрифты — из theme.tsx / Screen.styles.ts meetings-followup и meetings-protocol. */
export const tokens = {
  color: {
    pine: '#103f36',
    pineHover: '#185448',
    pineDeep: '#0a2b25',
    pineSoft: '#e7efe9',
    lime: '#d8f6a2',
    bg: '#f4f6f2',
    surface: '#ffffff',
    surfaceSoft: '#fafbf8',
    ink: '#172e29',
    heading: '#132c26',
    muted: '#526961',
    subtle: '#7c948b',
    coral: '#c94a3d',
    coralHover: '#b23e32',
    coralSoft: '#fbecea',
    amber: '#c8841d',
    amberSoft: '#fbf1df',
    success: '#2f7d4f',
    line: 'rgba(16, 63, 54, 0.10)',
    lineStrong: 'rgba(16, 63, 54, 0.18)',
    lineInput: 'rgba(16, 63, 54, 0.28)',
    track: '#e4ebe5',
    disabledBg: '#eef1ec',
    disabledInk: '#8a9a94',
    focusRing: 'rgba(16, 63, 54, 0.32)',
    overlay: 'rgba(10, 43, 37, 0.42)',
  },
  radius: {
    xs: '6px',
    sm: '10px',
    md: '12px',
    lg: '15px',
    xl: '18px',
    pill: '999px',
  },
  shadow: {
    sm: '0 1px 2px rgba(16, 63, 54, 0.04), 0 6px 18px -6px rgba(16, 63, 54, 0.07)',
    md: '0 1px 2px rgba(16, 63, 54, 0.04), 0 10px 26px -10px rgba(16, 63, 54, 0.09)',
    hover: '0 2px 6px rgba(16, 63, 54, 0.06), 0 12px 28px -10px rgba(16, 63, 54, 0.14)',
    popover: '0 2px 6px rgba(16, 63, 54, 0.08), 0 18px 40px -12px rgba(16, 63, 54, 0.22)',
  },
  font: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, Arial, sans-serif',
    pageTitle: 'clamp(26px, 2.5vw, 32px)',
    serif: 'Georgia, "Times New Roman", serif',
    size: { xs: '12px', sm: '13px', md: '14px', base: '15px', lg: '17px', xl: '20px' },
    weight: { regular: 400, medium: 550, semibold: 650, bold: 700 },
  },
  control: { heightSm: '32px', heightMd: '40px' },
  z: { popover: 1000, dialog: 1100, toast: 1200 },
} as const;

export type Tokens = typeof tokens;

/** Длительности переходов (press 80 мс, hover 120 мс, route 180 мс, fast/base/slow 160/240/320 мс) и общий easing. */
export const motion = {
  press: '80ms',
  hover: '120ms',
  route: '180ms',
  fast: '160ms',
  base: '240ms',
  slow: '320ms',
  ms: { fast: 160, base: 240, slow: 320 },
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

export type Motion = typeof motion;

/** Хелпер: `transition('opacity', 'fast')` → "opacity 160ms cubic-bezier(...)". */
export function transition(props: string | string[], speed: 'press' | 'hover' | 'route' | 'fast' | 'base' | 'slow' = 'base'): string {
  const list = Array.isArray(props) ? props : [props];
  return list.map((p) => `${p} ${motion[speed]} ${motion.easing}`).join(', ');
}

/** Глобально отключает движение при `prefers-reduced-motion: reduce`. */
export const reducedMotionCss = css`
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

export const focusRing = css`
  outline: 2px solid ${tokens.color.pine};
  outline-offset: 2px;
`;

/** Базовая палитра MFE, производная строго от `tokens.color`. */
export const mfePalette = { ...tokens.color } as const;
export type MfePalette = typeof mfePalette;

export interface MfeThemeOverrides<
  C extends Record<string, string> = Record<string, string>,
  R extends Record<string, string> = Record<string, string>,
  S extends Record<string, string> = Record<string, string>,
  F extends Record<string, string> = Record<string, string>,
> {
  colors?: Partial<Record<keyof MfePalette, string>> & C;
  radii?: Partial<Record<keyof Tokens['radius'], string>> & R;
  shadows?: Partial<Record<keyof Tokens['shadow'], string>> & S;
  fonts?: Partial<{ sans: string; serif: string; pageTitle: string }> & F;
}

/** Собирает тему MFE из токенов `@replica/ui` (без дублирования hex-палитр). */
export function createMfeThemePalette<
  C extends Record<string, string> = Record<never, never>,
  R extends Record<string, string> = Record<never, never>,
  S extends Record<string, string> = Record<never, never>,
  F extends Record<string, string> = Record<never, never>,
>(overrides?: MfeThemeOverrides<C, R, S, F>) {
  const colors = { ...mfePalette, ...overrides?.colors } as Record<keyof MfePalette, string> & C;
  const radii = { ...tokens.radius, ...overrides?.radii } as Record<keyof Tokens['radius'], string> & R;
  const shadows = { ...tokens.shadow, ...overrides?.shadows } as Record<keyof Tokens['shadow'], string> & S;
  const fonts = {
    sans: tokens.font.sans,
    serif: tokens.font.serif,
    pageTitle: tokens.font.pageTitle,
    ...overrides?.fonts,
  } as { sans: string; serif: string; pageTitle: string } & F;
  return { ...colors, colors, radii, shadows, fonts, fontFamily: fonts.sans, serifFamily: fonts.serif };
}

export type MfeThemePalette = ReturnType<typeof createMfeThemePalette>;
