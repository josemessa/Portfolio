import { useEffect, useRef, useState } from "react";
import { ACCENTS } from "../hooks/usePrefs";

// Colores de muestra de cada botón (los reales vienen del CSS según el tema).
const SWATCH = {
  orange: "#ff6b3d",
  blue: "#5b9dff",
  green: "#3ecf8e",
  violet: "#a78bfa",
  pink: "#ff5c9a",
};

export default function AccentPicker({ t, accent, setAccent }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Cierra al hacer clic fuera o al pulsar Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="accent" ref={ref}>
      <button
        className="icon-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.accent}
        title={t.accent}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span className="accent__dot" />
      </button>
      <div className="accent__menu" role="radiogroup" aria-label={t.accent} hidden={!open}>
        {ACCENTS.map((a) => (
          <button
            key={a}
            className="swatch"
            role="radio"
            aria-checked={accent === a}
            aria-label={t.accents[a]}
            title={t.accents[a]}
            style={{ "--sw": SWATCH[a] }}
            onClick={() => { setAccent(a); setOpen(false); }}
          />
        ))}
      </div>
    </div>
  );
}
