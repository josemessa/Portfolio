// Estadísticas de visitas para el backoffice (api/track.js y server/store.js).
//
// Sin cookies ni datos personales (país, ciudad aproximada y sistema operativo los saca el servidor):
// el identificador de la visita es aleatorio y solo vive en
// memoria mientras la página está abierta. Se cuenta: de dónde llega, idioma, ancho de pantalla,
// hasta qué secciones baja, qué botones pulsa (los que llevan data-track) y cuánto tiempo pasa.
//
// No se registra nada si no hay API (fuera de Vercel), si el navegador lo maneja un robot o
// una prueba automática, o si se ha abierto la web con ?notrack=1 (para no contar tus visitas;
// ?notrack=0 lo vuelve a activar).

export const API = (import.meta.env.VITE_CHAT_API || "").replace(/\/+$/, "");

function optedOut() {
  try {
    const flag = new URLSearchParams(window.location.search).get("notrack");
    if (flag === "1") localStorage.setItem("notrack", "1");
    if (flag === "0") localStorage.removeItem("notrack");
    return localStorage.getItem("notrack") === "1";
  } catch {
    return false;
  }
}

const robot = typeof navigator !== "undefined" && (navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent));
export const tracking = Boolean(API) && !robot && !optedOut();

const randomId = () =>
  crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export const visitId = randomId();

// text/plain evita la petición previa de CORS; keepalive deja terminar el envío al cerrar la pestaña.
export function sendToApi(path, payload) {
  if (!tracking) return;
  fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => { /* las estadísticas nunca deben romper la web */ });
}

const send = (payload) => sendToApi("/track", { id: visitId, ...payload });

const SECTIONS = ["about", "experience", "projects", "stack", "manifesto", "contact"];
let started = false;

export function startTracking(lang) {
  if (!tracking || started) return;
  started = true;

  const q = new URLSearchParams(window.location.search);
  send({
    type: "visit",
    ref: document.referrer,
    src: q.get("utm_source") || q.get("ref") || "",
    lang,
    w: window.innerWidth,
  });

  // Una sección cuenta como vista cuando su parte de arriba pasa del 60 % de la pantalla.
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      send({ type: "event", kind: "section", name: e.target.id });
      seen.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -40% 0px" });
  for (const id of SECTIONS) {
    const el = document.getElementById(id);
    if (el) seen.observe(el);
  }

  // Botones y enlaces marcados con data-track="nombre".
  document.addEventListener("click", (e) => {
    const el = e.target.closest?.("[data-track]");
    if (el) send({ type: "event", kind: "click", name: el.dataset.track });
  }, true);

  // Tiempo con la página visible: se manda al ocultarla (cambiar de pestaña, cerrar...).
  let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
  let total = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (visibleSince) total += Date.now() - visibleSince;
      visibleSince = 0;
      send({ type: "time", secs: Math.round(total / 1000) });
    } else {
      visibleSince = Date.now();
    }
  });
}
