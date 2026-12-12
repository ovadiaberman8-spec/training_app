export const colors = {
  background: '#F4F7F6',
  surface: '#FFFFFF',
  surfaceMuted: '#E8F3F0',
  border: '#DDE8E4',
  borderStrong: '#C5D6D0',

  text: '#1F2A2E',
  textSecondary: '#5E6F74',
  textMuted: '#8A9A9E',
  textInverse: '#FFFFFF',

  // Soft teal from the reference UI
  primary: '#2EC4B6',
  primarySoft: '#D8F5F1',
  primaryMuted: '#7EDDD4',
  primaryDark: '#1FA89C',

  success: '#2EC4B6',
  successSoft: '#D8F5F1',
  warning: '#F0A202',
  warningSoft: '#FFF1D6',
  danger: '#E4572E',
  dangerSoft: '#FFE2DA',

  protein: '#2EC4B6',
  carbs: '#2EC4B6',
  fat: '#2EC4B6',

  workout: '#5B8DEF',
  diary: '#2EC4B6',
  measure: '#2EC4B6',
  calendar: '#2EC4B6',

  phoneBezel: '#E6EEEC',
  phoneFrame: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  hero: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.4 },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  subtitle: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyBold: { fontSize: 16, fontWeight: '600' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  label: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.2 },
  micro: { fontSize: 11, fontWeight: '500' as const },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1F2A2E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  soft: {
    shadowColor: '#1F2A2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  shadows,
} as const;

export type Theme = typeof theme;
