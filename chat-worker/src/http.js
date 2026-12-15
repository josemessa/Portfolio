// Utilidades compartidas por las rutas del Worker.

export const json = (body, status, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

const origins = (env) => (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);

// Solo la web publicada (y el servidor local) pueden usar el chat y mandar estadísticas.
export const allowedOrigin = (request, env) => origins(env).includes(request.headers.get("Origin"));

export function cors(origin, env) {
  const allowed = origins(env);
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

// Límite por IP en memoria: es aproximado (cada instancia del Worker lleva su cuenta),
// suficiente para frenar abusos en un portfolio con poco tráfico.
export function limiter(max, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const h = hits.get(key);
    if (!h || now > h.reset) {
      if (hits.size > 5000) hits.clear(); // que no crezca sin fin
      hits.set(key, { n: 1, reset: now + windowMs });
      return false;
    }
    h.n += 1;
    return h.n > max;
  };
}

// Texto recortado y sin caracteres de control (salvo saltos de línea); vacío si no es texto.
const CONTROL = new RegExp("[" + String.fromCharCode(0) + "-" + String.fromCharCode(9) + String.fromCharCode(11) + "-" + String.fromCharCode(31) + String.fromCharCode(127) + "]", "g");
export const text = (v, max) =>
  typeof v === "string" ? v.replace(CONTROL, "").trim().slice(0, max) : "";
