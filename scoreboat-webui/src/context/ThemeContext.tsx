import { createContext, useEffect, useState, type FC } from "react";
import type { ThemeContextType, Theme, ProviderProps } from "../types";
import { storageService } from "../services/storage.service";
import { config } from "../config";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: FC<ProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = storageService.getItemFromStorage(
      config.storageKeys.theme
    ) as Theme | null;
    if (saved) {
      return saved;
    }

    if (window.matchMedia("prefers-color-scheme: dark").matches) {
      return "dark";
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    storageService.setItemToStorage(config.storageKeys.theme, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const value = {
    theme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export default ThemeContext;
