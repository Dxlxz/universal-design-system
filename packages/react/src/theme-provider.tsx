"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark" | "system";

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeClass(resolved: "light" | "dark") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
}

export type ThemeProviderProps = {
  children: ReactNode;
  /** Initial theme. Defaults to `"system"`. */
  defaultTheme?: Theme;
  /** Controlled theme (optional). */
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  /** Storage key for persistence. Pass `null` to disable. */
  storageKey?: string | null;
};

/**
 * Thin client ThemeProvider — toggles `.dark` on `document.documentElement`
 * (class strategy). No next-themes dependency.
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  theme: themeProp,
  onThemeChange,
  storageKey = "uds-theme",
}: ThemeProviderProps) {
  const [internalTheme, setInternalTheme] = useState<Theme>(() => {
    if (themeProp) return themeProp;
    if (typeof window !== "undefined" && storageKey) {
      const stored = window.localStorage.getItem(storageKey) as Theme | null;
      if (stored === "light" || stored === "dark" || stored === "system") {
        return stored;
      }
    }
    return defaultTheme;
  });

  const theme = themeProp ?? internalTheme;

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? getSystemTheme() : theme;

  useEffect(() => {
    applyThemeClass(theme === "system" ? getSystemTheme() : theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyThemeClass(mq.matches ? "dark" : "light");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback(
    (next: Theme) => {
      if (!themeProp) setInternalTheme(next);
      if (storageKey && typeof window !== "undefined") {
        window.localStorage.setItem(storageKey, next);
      }
      onThemeChange?.(next);
    },
    [themeProp, storageKey, onThemeChange],
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
