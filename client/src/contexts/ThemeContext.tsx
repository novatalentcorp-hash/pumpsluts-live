import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "cyberpunk" | "casino" | "minimal";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = localStorage.getItem("pumpsluts-theme");
    return (stored as Theme) || "cyberpunk";
  });

  useEffect(() => {
    const root = document.documentElement;
    // Remove all theme classes
    root.classList.remove("theme-cyberpunk", "theme-casino", "theme-minimal");
    
    // Add current theme class (cyberpunk is default, no class needed)
    if (theme !== "cyberpunk") {
      root.classList.add(`theme-${theme}`);
    }
    
    localStorage.setItem("pumpsluts-theme", theme);
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
