import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "sargam-theme";
const THEME_COLOR: Record<Theme, string> = { light: "#f7f2ea", dark: "#14110e" };

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme | null) {
  const root = document.documentElement;
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  const effective = theme ?? systemTheme();
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    if (theme) meta.setAttribute("content", THEME_COLOR[effective]);
  });
}

export function useTheme(): { theme: Theme; toggle: () => void } {
  const [chosen, setChosen] = useState<Theme | null>(storedTheme);
  const [system, setSystem] = useState<Theme>(systemTheme);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystem(query.matches ? "dark" : "light");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    apply(chosen);
  }, [chosen]);

  const theme = chosen ?? system;
  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setChosen(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice still applies for this visit.
    }
  }, [theme]);

  return { theme, toggle };
}
