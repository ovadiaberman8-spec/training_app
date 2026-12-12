export const colors = {
  background: '#F7FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F5FA',
  border: '#E4EBF2',
  borderStrong: '#D0DBE6',

  text: '#1A2B3C',
  textSecondary: '#5A6F82',
  textMuted: '#8A9BB0',
  textInverse: '#FFFFFF',

  primary: '#3B82F6',
  primarySoft: '#DBEAFE',
  primaryMuted: '#93C5FD',
  primaryDark: '#2563EB',

  success: '#10B981',
  successSoft: '#D1FAE5',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  danger: '#EF4444',
  dangerSoft: '#FEE2E2',

  protein: '#3B82F6',
  carbs: '#22C55E',
  fat: '#F59E0B',

  workout: '#6366F1',
  diary: '#EC4899',
  measure: '#14B8A6',
  calendar: '#0EA5E9',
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
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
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
    shadowColor: '#1A2B3C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  soft: {
    shadowColor: '#1A2B3C',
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
