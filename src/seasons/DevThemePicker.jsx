import { ALL, EVENTS } from "./calendar";

// Selector para probar los temas mientras se desarrolla. Solo se monta con `npm run dev`
// (ver App.jsx); en la web publicada no existe. Cambia ?tema= o ?fecha= y recarga.

const label = (t) => (typeof t.badge === "function" ? t.badge(new Date()) : t.badge).es;

export default function DevThemePicker() {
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
    <div className="dev-picker" role="group" aria-label="Probar temas (solo en desarrollo)">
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
      <input type="date" value={q.get("fecha") || ""} onChange={(e) => go("fecha", e.target.value)} title="Probar una fecha" />
    </div>
  );
}
