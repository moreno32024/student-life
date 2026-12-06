import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { DARK_THEME, LIGHT_THEME, ThemeMode, ThemePalette } from './colors';

const THEME_STORAGE_KEY = 'student_life_theme_mode';

interface ThemeState {
  mode: ThemeMode;
  colors: ThemePalette;
  isHydrated: boolean;
  hydrateTheme: () => Promise<void>;
  toggleTheme: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  colors: LIGHT_THEME,
  isHydrated: false,

  hydrateTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        set({
          mode: saved,
          colors: saved === 'dark' ? DARK_THEME : LIGHT_THEME,
          isHydrated: true,
        });
        return;
      }
    } catch {
      // Fallback to default light mode
    }
    set({ mode: 'light', colors: LIGHT_THEME, isHydrated: true });
  },

  toggleTheme: async () => {
    const nextMode: ThemeMode = get().mode === 'light' ? 'dark' : 'light';
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    await get().setThemeMode(nextMode);
  },

  setThemeMode: async (mode: ThemeMode) => {
    set({
      mode,
      colors: mode === 'dark' ? DARK_THEME : LIGHT_THEME,
    });
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore persistence errors
    }
  },
}));
