import { useState, useEffect } from "react";

interface ThemeConfig {
  variant?: "professional" | "tint" | "vibrant";
  appearance?: "light" | "dark" | "system";
  primary?: string;
  radius?: number;
}

const defaultTheme: ThemeConfig = {
  variant: "professional",
  appearance: "system",
  primary: "hsl(230, 50%, 40%)",
  radius: 0.5,
};

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem("theme");
    return saved ? JSON.parse(saved) : defaultTheme;
  });

  const setTheme = (newTheme: ThemeConfig | string) => {
    const updatedTheme =
      typeof newTheme === "string"
        ? { ...theme, appearance: newTheme }
        : { ...theme, ...newTheme };

    setThemeState(updatedTheme);
    localStorage.setItem("theme", JSON.stringify(updatedTheme));

    // Update the theme.json dynamically
    fetch("/api/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedTheme),
    }).catch(console.error);

    // Update the document classes for dark mode
    if (updatedTheme.appearance === "dark" || 
        (updatedTheme.appearance === "system" && 
         window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Listen for system theme changes
  useEffect(() => {
    if (theme.appearance === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = (e: MediaQueryListEvent) => {
        document.documentElement.classList.toggle("dark", e.matches);
      };

      mediaQuery.addEventListener("change", handler);
      return () => mediaQuery.removeEventListener("change", handler);
    }
  }, [theme.appearance]);

  return { theme, setTheme };
}
