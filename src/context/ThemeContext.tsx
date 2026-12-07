import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export const Colors = {
  light: {
    text: '#1F2430',
    textSecondary: '#6B7280',
    background: '#F7F8FC',
    card: '#FFFFFF',
    border: '#E2E5EE',
    primary: '#4F46E5',
    primaryText: '#FFFFFF',
    danger: '#B3261E',
    success: '#16A34A',
    warning: '#B45309',
    disabled: '#C7C9D9',
    tabBar: '#FFFFFF',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#B0B4BA',
    background: '#000000',
    card: '#212225',
    border: '#2E3135',
    primary: '#6366F1',
    primaryText: '#FFFFFF',
    danger: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    disabled: '#4B5563',
    tabBar: '#1A1A1A',
  },
} as const;

type ThemeContextType = {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => Promise<void>;
  colors: (typeof Colors)[ThemeMode];
  isDark: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = 'task-manager:theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved === 'light' || saved === 'dark') {
          setThemeState(saved);
        } else {
          setThemeState(systemScheme === 'dark' ? 'dark' : 'light');
        }
      } catch {
        setThemeState('light');
      } finally {
        setLoaded(true);
      }
    })();
  }, [systemScheme]);

  const setTheme = async (mode: ThemeMode) => {
    await AsyncStorage.setItem(THEME_KEY, mode);
    setThemeState(mode);
  };

  const colors = Colors[theme];

  if (!loaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
