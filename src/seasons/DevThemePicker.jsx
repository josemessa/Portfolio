import { useEffect, useState } from "react";
import { Eye, EyeSlash, Question, X } from "@phosphor-icons/react";
import { ALL, EVENTS } from "./calendar";

// Selector para probar los temas: también está en la web publicada. Cambia ?tema= o ?fecha= y recarga.
// Sale plegado tras un ojo, con un "¿Qué es esto?" que lo explica; si se abre, sigue abierto al
// recargar durante la sesión.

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

const label = (t, lang) => (typeof t.badge === "function" ? t.badge(new Date()) : t.badge)[lang];

const OPEN_KEY = "dev-picker-open";

export default function DevThemePicker({ t, lang }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem(OPEN_KEY) === "1");
  const [info, setInfo] = useState(false);
  const setPicker = (value) => {
    sessionStorage.setItem(OPEN_KEY, value ? "1" : "0");
    setOpen(value);
    setInfo(false);
  };
  // La explicación se cierra con Escape.
  useEffect(() => {
    if (!info) return;
    const onKey = (e) => e.key === "Escape" && setInfo(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [info]);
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
    <div className={`dev-picker${open ? "" : " dev-picker--closed"}`} role="group" aria-label={t.group}>
      {info && (
        <div className="dev-picker__info" id="dev-picker-info" role="dialog" aria-label={t.what}>
          <button type="button" className="dev-picker__x" onClick={() => setInfo(false)} aria-label={t.closeInfo}>
            <X size={14} />
          </button>
          <p>{t.info}</p>
          <button type="button" className="dev-picker__try" onClick={() => setPicker(true)} data-track="temas-probar">{t.tryIt}</button>
        </div>
      )}
      {!open && (
        <button type="button" className="dev-picker__what" onClick={() => setInfo((v) => !v)} data-track="temas-que-es"
          aria-expanded={info} aria-controls="dev-picker-info">
          <Question size={14} /> {t.what}
        </button>
      )}
      <button type="button" className="dev-picker__eye" onClick={() => setPicker(!open)} aria-expanded={open}
        aria-label={open ? t.hide : t.show} title={open ? t.hide : t.show}>
        {open ? <EyeSlash size={16} /> : <Eye size={16} />}
      </button>
      {open && <>
      <span>{t.theme}</span>
      <select value={q.get("tema") || ""} onChange={(e) => go("tema", e.target.value)}>
        <option value="">{t.real}</option>
        <optgroup label={t.events}>
          {EVENTS.map((e) => <option key={e.id} value={e.id}>{label(e, lang)}</option>)}
        </optgroup>
        <optgroup label={t.seasons}>
          {ALL.filter((e) => !EVENTS.includes(e)).map((e) => <option key={e.id} value={e.id}>{label(e, lang)}</option>)}
        </optgroup>
      </select>
      {/* La fecha se escribe como dd/mm/aaaa y se aplica con Enter o "Ir". */}
      <form onSubmit={(e) => {
        e.preventDefault();
        const v = toIso(new FormData(e.currentTarget).get("fecha").trim());
        if (v !== null) go("fecha", v);
        else e.currentTarget.elements.fecha.setCustomValidity(t.bad);
        e.currentTarget.reportValidity();
      }}>
        <input
          name="fecha" defaultValue={toEs(q.get("fecha"))} placeholder={t.datePh} size="10"
          inputMode="numeric" autoComplete="off" title={t.date} aria-label={t.date}
          onInput={(e) => e.currentTarget.setCustomValidity("")}
        />
        <button type="submit">{t.go}</button>
      </form>
      </>}
    </div>
  );
}
