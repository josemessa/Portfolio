// Utilidades compartidas por las funciones de /api.

import { neon } from "@neondatabase/serverless";

// Conexión a la base de datos (Neon Postgres). Se crea la primera vez que hace falta;
// sin DATABASE_URL devuelve null y las rutas responden sin guardar nada.
let sql;
export const db = () => (process.env.DATABASE_URL ? (sql ??= neon(process.env.DATABASE_URL)) : null);

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

// La web y la API van en el mismo dominio: solo se aceptan envíos hechos desde la propia web.
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const own = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === own;
  } catch {
    return false;
  }
}

// IP y país los pone Vercel en cabeceras. La IP solo se usa para el límite de abajo, nunca se guarda.
export const ipOf = (request) =>
  request.headers.get("x-real-ip") || (request.headers.get("x-forwarded-for") || "?").split(",")[0].trim();
export const countryOf = (request) => text(request.headers.get("x-vercel-ip-country"), 2);

// Ciudad aproximada (Vercel la manda codificada para URL); a menudo es la de la operadora o la VPN.
export function cityOf(request) {
  try { return text(decodeURIComponent(request.headers.get("x-vercel-ip-city") || ""), 60); }
  catch { return ""; }
}

// Sistema operativo, sin versión, a partir del navegador.
export function osOf(request) {
  const ua = request.headers.get("user-agent") || "";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Windows/.test(ua)) return "Windows";
  if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
  if (/Linux|X11/.test(ua)) return "Linux";
  return "";
}

// Límite por IP en memoria: es aproximado (cada instancia lleva su cuenta),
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

// Envuelve una ruta POST: solo desde la propia web y sin dejar escapar errores.
export const post = (handler) => async (request) => {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  try {
    return await handler(request);
  } catch (err) {
    console.error(err);
    return json({ error: "server" }, 500);
  }
};
