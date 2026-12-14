import { useEffect, useMemo, useState } from "react";
import { currentTheme } from "./calendar";

const KEY = "deco-off";

// Tema de la fecha actual. El visitante puede apagarlo; se recuerda solo para ese tema,
// así que el siguiente evento vuelve a aparecer.
export default function useSeason() {
  const theme = useMemo(() => currentTheme(), []);
  const [off, setOff] = useState(() => {
    try { return localStorage.getItem(KEY) === theme.id; } catch { return false; }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (off) {
      delete root.dataset.season;
      root.style.removeProperty("--s-accent-d");
      root.style.removeProperty("--s-accent-l");
      return;
    }
    root.dataset.season = theme.id;
    root.style.setProperty("--s-accent-d", theme.accent[0]);
    root.style.setProperty("--s-accent-l", theme.accent[1]);
  }, [theme, off]);

  const toggle = () =>
    setOff((o) => {
      try { o ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, theme.id); } catch { /* modo privado */ }
      return !o;
    });

  return { theme, off, toggle };
}
