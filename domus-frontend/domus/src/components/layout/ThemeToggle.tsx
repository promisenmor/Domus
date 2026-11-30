"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { messages } from "@/lib/i18n";
import { useSiteLocale } from "./SiteLocaleProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const text = messages[useSiteLocale()].theme;
  const isDark = theme === "dark";

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={isDark ? text.light : text.dark}
      aria-pressed={isDark}
      onClick={toggleTheme}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
