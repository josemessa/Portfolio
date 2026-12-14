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

// Idioma y tema, recordados entre visitas.
export default function usePrefs() {
  const [lang, setLang] = useState(initialLang);
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("lang", lang); } catch { /* modo privado */ }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch { /* modo privado */ }
  }, [theme]);

  return {
    lang,
    theme,
    toggleLang: () => setLang((l) => (l === "es" ? "en" : "es")),
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}
