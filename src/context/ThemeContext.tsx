import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

const THEME_KEY = "task-manager:theme";

type Theme = "light" | "dark";

type Colors = {
  background: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  primary: string;
  danger: string;
};

const lightColors: Colors = {
  background: "#F7F8FC",
  card: "#FFFFFF",
  text: "#1F2430",
  subtext: "#6B7280",
  border: "#E2E5EE",
  primary: "#4F46E5",
  danger: "#B3261E",
};

const darkColors: Colors = {
  background: "#111827",
  card: "#1F2937",
  text: "#F9FAFB",
  subtext: "#9CA3AF",
  border: "#374151",
  primary: "#6366F1",
  danger: "#F87171",
};

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  colors: Colors;
  loading: boolean;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: async () => {},
  colors: lightColors,
  loading: true,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTheme() {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);

        if (saved === "light" || saved === "dark") {
          setThemeState(saved);
        }
      } finally {
        setLoading(false);
      }
    }

    loadTheme();
  }, []);

  async function setTheme(next: Theme) {
    setThemeState(next);

    try {
      await AsyncStorage.setItem(THEME_KEY, next);
    } catch (error) {
      console.log("Could not save theme");
    }
  }

  const colors = theme === "dark" ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors, loading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
