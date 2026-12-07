export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceSecondary: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  secondary: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  info: string;
  infoSoft: string;
  error: string;
  errorSoft: string;
  shadowColor: string;
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSecondary: '#F1F5F9',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#2563EB',
  secondary: '#0EA5E9',
  accentSoft: '#EFF6FF',
  success: '#10B981',
  successSoft: '#ECFDF5',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
  info: '#0EA5E9',
  infoSoft: '#F0F9FF',
  error: '#EF4444',
  errorSoft: '#FEF2F2',
  shadowColor: '#0F172A',
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#0B1120',
  surface: '#1E293B',
  surfaceSecondary: '#0F172A',
  border: '#334155',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#3B82F6',
  secondary: '#38BDF8',
  accentSoft: '#172554',
  success: '#10B981',
  successSoft: '#064E3B',
  warning: '#FBBF24',
  warningSoft: '#451A03',
  info: '#38BDF8',
  infoSoft: '#082F49',
  error: '#EF4444',
  errorSoft: '#7F1D1D',
  shadowColor: '#020617',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
