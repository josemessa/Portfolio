import { useState } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { ALL, EVENTS } from "./calendar";

// Selector para probar los temas mientras se desarrolla. Solo se monta con `npm run dev`
// (ver App.jsx); en la web publicada no existe. Cambia ?tema= o ?fecha= y recarga.
// Sale plegado tras un ojo; si se abre, sigue abierto al recargar durante la sesión.

// "31/12/2026" -> "2026-12-31"; vacío -> "" (vuelve a la fecha real); inválido -> null.
const toIso = (v) => {
  if (!v) return "";
  const m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const [d, mo, y] = [+m[1], +m[2], +m[3]];
  const date = new Date(y, mo - 1, d);
  if (date.getMonth() !== mo - 1 || date.getDate() !== d) return null; // p. ej. 31/02
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};
const toEs = (iso) => (iso ? iso.split("-").reverse().join("/") : "");

const label = (t) => (typeof t.badge === "function" ? t.badge(new Date()) : t.badge).es;

const OPEN_KEY = "dev-picker-open";

export default function DevThemePicker() {
  const [open, setOpen] = useState(() => sessionStorage.getItem(OPEN_KEY) === "1");
  const toggle = () => setOpen((o) => {
    sessionStorage.setItem(OPEN_KEY, o ? "0" : "1");
    return !o;
  });
  const q = new URLSearchParams(window.location.search);
  const go = (key, value) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("tema");
    url.searchParams.delete("fecha");
    if (value) url.searchParams.set(key, value);
    // Por si se había quitado la decoración de ese tema.
    localStorage.removeItem("deco-off");
    window.location.href = url.toString();
  };

  return (
    <div className={`dev-picker${open ? "" : " dev-picker--closed"}`} role="group" aria-label="Probar temas (solo en desarrollo)">
      <button type="button" className="dev-picker__eye" onClick={toggle} aria-expanded={open}
        aria-label={open ? "Ocultar selector de temas" : "Mostrar selector de temas"} title={open ? "Ocultar" : "Probar temas"}>
        {open ? <EyeSlash size={16} /> : <Eye size={16} />}
      </button>
      {open && <>
      <span>Tema</span>
      <select value={q.get("tema") || ""} onChange={(e) => go("tema", e.target.value)}>
        <option value="">Fecha real</option>
        <optgroup label="Eventos">
          {EVENTS.map((t) => <option key={t.id} value={t.id}>{label(t)}</option>)}
        </optgroup>
        <optgroup label="Estaciones">
          {ALL.filter((t) => !EVENTS.includes(t)).map((t) => <option key={t.id} value={t.id}>{label(t)}</option>)}
        </optgroup>
      </select>
      {/* La fecha se escribe como dd/mm/aaaa y se aplica con Enter o "Ir". */}
      <form onSubmit={(e) => {
        e.preventDefault();
        const v = toIso(new FormData(e.currentTarget).get("fecha").trim());
        if (v !== null) go("fecha", v);
        else e.currentTarget.elements.fecha.setCustomValidity("Usa dd/mm/aaaa");
        e.currentTarget.reportValidity();
      }}>
        <input
          name="fecha" defaultValue={toEs(q.get("fecha"))} placeholder="dd/mm/aaaa" size="10"
          inputMode="numeric" autoComplete="off" title="Probar una fecha (dd/mm/aaaa)"
          onInput={(e) => e.currentTarget.setCustomValidity("")}
        />
        <button type="submit">Ir</button>
      </form>
      </>}
    </div>
  );
}
