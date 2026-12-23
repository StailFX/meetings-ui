import { tokens, type Tokens } from './themeTokens';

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
