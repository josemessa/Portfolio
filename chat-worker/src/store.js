// Estadísticas de la web y registro del chat, guardados en D1 (binding DB).
//
// Sin cookies ni datos personales: la visita lleva un identificador aleatorio que solo vive
// mientras la página está abierta, el país lo da Cloudflare y la IP no se guarda nunca.
// Los datos de más de un año se borran cada noche (cron en wrangler.toml).

import { json, limiter, text } from "./http.js";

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

// POST /track: { type: "visit" | "event" | "time", id, ... }
export async function handleTrack(request, env, headers) {
  if (!env.DB) return json({ ok: false }, 200, headers);
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  if (limitedTrack(ip)) return json({ error: "rate" }, 429, headers);

  const b = await body(request);
  if (!b || !ID.test(b.id || "")) return json({ error: "bad request" }, 400, headers);
  const now = Date.now();

  if (b.type === "visit") {
    const own = new URL(request.headers.get("Origin")).hostname;
    await env.DB.prepare(
      "INSERT OR IGNORE INTO visits (id, ts, day, ref, src, country, device, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ).bind(
      b.id, now, madridDay(now), refHost(b.ref, own), text(b.src, 40).toLowerCase(),
      text(request.cf?.country, 2), deviceOf(Number(b.w) || 0), b.lang === "en" ? "en" : "es",
    ).run();
  } else if (b.type === "event") {
    const kind = b.kind === "section" ? "section" : b.kind === "click" ? "click" : null;
    if (!kind || !NAME.test(b.name || "")) return json({ error: "bad request" }, 400, headers);
    // Cada sección o clic cuenta una vez por visita.
    await env.DB.prepare("INSERT OR IGNORE INTO events (visit_id, ts, kind, name) VALUES (?, ?, ?, ?)")
      .bind(b.id, now, kind, b.name).run();
  } else if (b.type === "time") {
    const secs = Math.max(0, Math.min(Math.round(Number(b.secs) || 0), 4 * 3600));
    await env.DB.prepare("UPDATE visits SET duration = MAX(duration, ?) WHERE id = ?").bind(secs, b.id).run();
  } else {
    return json({ error: "bad request" }, 400, headers);
  }
  return json({ ok: true }, 200, headers);
}

// POST /log: { chat, visit, lang, q, a, source } — una pregunta del chat y su respuesta.
export async function handleLog(request, env, headers) {
  if (!env.DB) return json({ ok: false }, 200, headers);
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  if (limitedLog(ip)) return json({ error: "rate" }, 429, headers);

  const b = await body(request);
  const q = text(b?.q, 1000), a = text(b?.a, 2000);
  if (!b || !ID.test(b.chat || "") || !q || !a) return json({ error: "bad request" }, 400, headers);
  const visit = ID.test(b.visit || "") ? b.visit : null;
  const now = Date.now();
  const device = visit
    ? (await env.DB.prepare("SELECT device FROM visits WHERE id = ?").bind(visit).first("device")) || ""
    : "";

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO chats (id, visit_id, started, updated, lang, country, device, turns)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT(id) DO UPDATE SET updated = excluded.updated, turns = turns + 1`,
    ).bind(b.chat, visit, now, now, b.lang === "en" ? "en" : "es", text(request.cf?.country, 2), device),
    env.DB.prepare("INSERT INTO messages (chat_id, ts, role, text, source) VALUES (?, ?, 'user', ?, NULL)")
      .bind(b.chat, now, q),
    env.DB.prepare("INSERT INTO messages (chat_id, ts, role, text, source) VALUES (?, ?, 'assistant', ?, ?)")
      .bind(b.chat, now + 1, a, ["ai", "local", "fallback"].includes(b.source) ? b.source : "local"),
  ]);
  return json({ ok: true }, 200, headers);
}

// Borra lo que tenga más de un año. Lo lanza el cron diario.
export async function cleanup(env) {
  if (!env.DB) return;
  const limit = Date.now() - RETENTION_DAYS * 86400000;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM messages WHERE chat_id IN (SELECT id FROM chats WHERE updated < ?)").bind(limit),
    env.DB.prepare("DELETE FROM chats WHERE updated < ?").bind(limit),
    env.DB.prepare("DELETE FROM events WHERE ts < ?").bind(limit),
    env.DB.prepare("DELETE FROM visits WHERE ts < ?").bind(limit),
  ]);
}
