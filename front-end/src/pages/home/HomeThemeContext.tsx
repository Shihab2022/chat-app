import React, { createContext, useContext, useState, useCallback } from "react";

export type HomeBgMode = "dark" | "light";

interface HomeThemeContextValue {
  mode: HomeBgMode;
  isLight: boolean;
  setMode: (mode: HomeBgMode) => void;
  toggleMode: () => void;
}

const STORAGE_KEY = "chatty_home_bg_mode";

const HomeThemeContext = createContext<HomeThemeContextValue>({
  mode: "dark",
  isLight: false,
  setMode: () => {},
  toggleMode: () => {},
});

const readInitialMode = (): HomeBgMode => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
};

export const HomeThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setModeState] = useState<HomeBgMode>(readInitialMode);

  const setMode = useCallback((next: HomeBgMode) => {
    setModeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next: HomeBgMode = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
  }, []);

  return (
    <HomeThemeContext.Provider
      value={{
        mode,
        isLight: mode === "light",
        setMode,
        toggleMode,
      }}
    >
      {children}
    </HomeThemeContext.Provider>
  );
};

export const useHomeTheme = () => useContext(HomeThemeContext);
