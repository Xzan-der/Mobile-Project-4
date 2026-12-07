import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useColorScheme } from "react-native";

export type ThemeMode = "light" | "dark";

export const Colors = {
  light: {
    text: "#1F2430",
    textSecondary: "#6B7280",
    subtext: "#6B7280",
    background: "#F7F8FC",
    card: "#FFFFFF",
    border: "#E2E5EE",
    primary: "#4F46E5",
    primaryText: "#FFFFFF",
    danger: "#B3261E",
    success: "#16A34A",
    warning: "#B45309",
    disabled: "#C7C9D9",
    tabBar: "#FFFFFF",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#B0B4BA",
    subtext: "#B0B4BA",
    background: "#000000",
    card: "#212225",
    border: "#2E3135",
    primary: "#6366F1",
    primaryText: "#FFFFFF",
    danger: "#EF4444",
    success: "#22C55E",
    warning: "#F59E0B",
    disabled: "#4B5563",
    tabBar: "#1A1A1A",
  },
} as const;

export type ThemeColors = (typeof Colors)[ThemeMode];

type ThemeContextType = {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => Promise<void>;
  colors: ThemeColors;
  isDark: boolean;
  loading: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = "task-manager:theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>(
    systemScheme === "dark" ? "dark" : "light"
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadTheme() {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (!active) return;

        if (saved === "light" || saved === "dark") {
          setThemeState(saved);
        } else {
          setThemeState(systemScheme === "dark" ? "dark" : "light");
        }
      } catch {
        if (active) {
          setThemeState(systemScheme === "dark" ? "dark" : "light");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTheme();

    return () => {
      active = false;
    };
  }, [systemScheme]);

  const setTheme = async (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch {
      console.warn("Could not save theme preference");
    }
  };

  const colors = Colors[theme];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        colors,
        isDark: theme === "dark",
        loading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
