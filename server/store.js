// Estadísticas de la web y registro del chat, guardados en Neon Postgres.
//
// Sin cookies ni datos personales: la visita lleva un identificador aleatorio que solo vive
// mientras la página está abierta, el país y la ciudad aproximada los da Vercel, el sistema
// operativo sale del navegador y la IP no se guarda nunca.
// Los datos de más de un año se borran cada noche (api/cleanup.js).

import { cityOf, countryOf, db, ipOf, json, limiter, osOf, text } from "./http.js";

const limitedTrack = limiter(300, 10 * 60 * 1000); // eventos por IP cada 10 minutos
const limitedLog = limiter(60, 10 * 60 * 1000);    // mensajes del chat por IP cada 10 minutos
const RETENTION_DAYS = 365;

const ID = /^[a-z0-9-]{8,40}$/i;
const NAME = /^[a-z0-9-]{1,40}$/;

// Fecha del día en hora de Madrid ("2026-12-15").
export const madridDay = (ts) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date(ts));

const deviceOf = (w) => (w > 0 && w < 768 ? "móvil" : w >= 768 && w < 1024 ? "tablet" : "ordenador");

// De dónde viene la visita, resumido: "linkedin.com", "google", "" (directo o la propia web).
function refHost(ref, ownHost) {
  const raw = text(ref, 300);
  if (!raw) return "";
  try {
    const u = new URL(raw);
    if (u.protocol === "android-app:") return u.hostname.includes("linkedin") ? "linkedin.com" : u.hostname;
    const host = u.hostname.replace(/^(www|m|l|lm)\./, "");
    if (!host || host === ownHost) return "";
    if (host === "lnkd.in" || host.endsWith("linkedin.com")) return "linkedin.com";
    if (/^google\./.test(host) || host.includes(".google.")) return "google";
    if (host === "t.co" || host === "x.com" || host === "twitter.com") return "x.com";
    return host;
  } catch {
    return "";
  }
}

async function body(request) {
  try { return JSON.parse(await request.text()); } catch { return null; }
}

// POST /api/track: { type: "visit" | "event" | "time", id, ... }
export async function handleTrack(request) {
  const sql = db();
  if (!sql) return json({ ok: false });
  if (limitedTrack(ipOf(request))) return json({ error: "rate" }, 429);

  const b = await body(request);
  if (!b || !ID.test(b.id || "")) return json({ error: "bad request" }, 400);
  const now = Date.now();

  if (b.type === "visit") {
    const own = new URL(request.headers.get("origin")).hostname.replace(/^www\./, "");
    await sql.query(
      `INSERT INTO visits (id, ts, day, ref, src, country, city, device, os, lang) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [b.id, now, madridDay(now), refHost(b.ref, own), text(b.src, 40).toLowerCase(),
        countryOf(request), cityOf(request), deviceOf(Number(b.w) || 0), osOf(request), b.lang === "en" ? "en" : "es"],
    );
  } else if (b.type === "event") {
    const kind = b.kind === "section" ? "section" : b.kind === "click" ? "click" : null;
    if (!kind || !NAME.test(b.name || "")) return json({ error: "bad request" }, 400);
    // Cada sección o clic cuenta una vez por visita.
    await sql.query(
      "INSERT INTO events (visit_id, ts, kind, name) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING",
      [b.id, now, kind, b.name],
    );
  } else if (b.type === "time") {
    const secs = Math.max(0, Math.min(Math.round(Number(b.secs) || 0), 4 * 3600));
    await sql.query("UPDATE visits SET duration = GREATEST(duration, $1) WHERE id = $2", [secs, b.id]);
  } else {
    return json({ error: "bad request" }, 400);
  }
  return json({ ok: true });
}

// POST /api/log: { chat, visit, lang, q, a, source }: una pregunta del chat y su respuesta.
export async function handleLog(request) {
  const sql = db();
  if (!sql) return json({ ok: false });
  if (limitedLog(ipOf(request))) return json({ error: "rate" }, 429);

  const b = await body(request);
  const q = text(b?.q, 1000), a = text(b?.a, 2000);
  if (!b || !ID.test(b.chat || "") || !q || !a) return json({ error: "bad request" }, 400);
  const visit = ID.test(b.visit || "") ? b.visit : null;
  const now = Date.now();
  const device = visit
    ? (await sql.query("SELECT device FROM visits WHERE id = $1", [visit]))[0]?.device || ""
    : "";
  const source = ["ai", "local", "fallback"].includes(b.source) ? b.source : "local";

  await sql.transaction([
    sql.query(
      `INSERT INTO chats (id, visit_id, started, updated, lang, country, city, device, os, turns)
       VALUES ($1, $2, $3, $3, $4, $5, $6, $7, $8, 1)
       ON CONFLICT (id) DO UPDATE SET updated = EXCLUDED.updated, turns = chats.turns + 1`,
      [b.chat, visit, now, b.lang === "en" ? "en" : "es", countryOf(request), cityOf(request), device, osOf(request)],
    ),
    sql.query("INSERT INTO messages (chat_id, ts, role, text, source) VALUES ($1, $2, 'user', $3, NULL)", [b.chat, now, q]),
    sql.query("INSERT INTO messages (chat_id, ts, role, text, source) VALUES ($1, $2, 'assistant', $3, $4)", [b.chat, now + 1, a, source]),
  ]);
  return json({ ok: true });
}

// Borra lo que tenga más de un año. Lo lanza cada noche la programación de api/cleanup.js.
export async function cleanup() {
  const sql = db();
  if (!sql) return;
  const limit = Date.now() - RETENTION_DAYS * 86400000;
  await sql.transaction([
    sql.query("DELETE FROM messages WHERE chat_id IN (SELECT id FROM chats WHERE updated < $1)", [limit]),
    sql.query("DELETE FROM chats WHERE updated < $1", [limit]),
    sql.query("DELETE FROM events WHERE ts < $1", [limit]),
    sql.query("DELETE FROM visits WHERE ts < $1", [limit]),
  ]);
}
