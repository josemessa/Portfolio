import { useEffect, useState } from "react";

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};

const initialLang = () =>
  read("lang", navigator.language?.toLowerCase().startsWith("es") ? "es" : "en");

const initialTheme = () =>
  read("theme", window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

export const ACCENTS = ["orange", "blue", "green", "violet", "pink"];

const initialAccent = () => {
  const a = read("accent", "orange");
  return ACCENTS.includes(a) ? a : "orange";
};

// Idioma, tema y color de énfasis, recordados entre visitas.
export default function usePrefs() {
  const [lang, setLang] = useState(initialLang);
  const [theme, setTheme] = useState(initialTheme);
  const [accent, setAccent] = useState(initialAccent);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("lang", lang); } catch { /* modo privado */ }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch { /* modo privado */ }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    try { localStorage.setItem("accent", accent); } catch { /* modo privado */ }
  }, [accent]);

  return {
    lang,
    theme,
    accent,
    setAccent,
    toggleLang: () => setLang((l) => (l === "es" ? "en" : "es")),
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}
