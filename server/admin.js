// Backoffice: /admin (estadísticas), /admin/datos.json (todo en JSON) y /admin/linkedin (admin-linkedin.js).
// Protegido con usuario y contraseña (ADMIN_PASSWORD en Vercel) mediante la autenticación básica del navegador.
// Las páginas no llevan JavaScript; los cambios van por formularios POST que solo se aceptan desde la propia web.
// Todo lo que escriben los visitantes se escapa antes de pintarlo.

import { createHash, timingSafeEqual } from "node:crypto";
import { db, ipOf, limiter, sameOrigin } from "./http.js";
import { madridDay } from "./store.js";

const failed = limiter(10, 15 * 60 * 1000); // intentos fallidos de contraseña por IP
const PERIODS = [7, 30, 90, 365];
const CHAT_LIMIT = 150;

const SECTIONS = [
  ["about", "Sobre mí"],
  ["experience", "Experiencia"],
  ["projects", "Proyectos"],
  ["stack", "Con qué trabajo"],
  ["manifesto", "La frase"],
  ["contact", "¿Hablamos?"],
];
const CLICKS = {
  "email-nav": "Escríbeme (menú)",
  "email-hero": "Escríbeme (portada)",
  "email-contacto": "Escríbeme (contacto)",
  "copiar-email": "Copiar email",
  "linkedin-hero": "LinkedIn (portada)",
  linkedin: "LinkedIn (contacto)",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  "ver-experiencia": "Ver experiencia",
  zoddak: "Visitar zoddak.com",
  "ejemplo-webs": "Ejemplo de web para agencias",
  "chat-abrir": "Abrir el chat",
  "temas-que-es": "¿Qué es esto? (temas)",
  "temas-probar": "Probar temas",
  idioma: "Cambiar idioma",
  modo: "Modo claro / oscuro",
  "cv-contacto": "Descargar CV (contacto)",
  "recruiter-abrir": "Abrir modo recruiter",
  "recruiter-email": "Escríbeme (modo recruiter)",
  "recruiter-cv": "Descargar CV (modo recruiter)",
};

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Único script del panel: al enviar un formulario con un botón data-wait, muestra la pantalla
// de espera con el logo animado (crear un borrador con IA o publicar tarda varios segundos).
// La política de seguridad solo deja ejecutar este script, identificado por su huella.
const WAIT_SCRIPT = `(() => {
  const box = document.getElementById("wait");
  const msg = document.getElementById("wait-msg");
  document.addEventListener("submit", (e) => {
    const text = e.submitter && e.submitter.dataset.wait;
    if (!text || e.defaultPrevented) return;
    msg.textContent = text;
    box.hidden = false;
    document.body.setAttribute("aria-busy", "true");
  });
  // Al volver atrás, el navegador puede enseñar la página guardada con la espera puesta.
  window.addEventListener("pageshow", () => { box.hidden = true; document.body.removeAttribute("aria-busy"); });
})();`;
const WAIT_HASH = createHash("sha256").update(WAIT_SCRIPT).digest("base64");

export const SECURITY = {
  "Content-Security-Policy": `default-src 'none'; script-src 'sha256-${WAIT_HASH}'; style-src 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
  "X-Frame-Options": "DENY",
  // same-origin y no no-referrer: con no-referrer el navegador manda "Origin: null" en los formularios
  // y no se podría comprobar que vienen del propio panel.
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
};

// ---------- Acceso ----------

const hash = (v) => createHash("sha256").update(v).digest();
const sameSecret = (a, b) => timingSafeEqual(hash(a), hash(b));

// Usuario "josemessa" (se puede cambiar con la variable ADMIN_USER) y la contraseña de ADMIN_PASSWORD.
const USER = process.env.ADMIN_USER || "josemessa";

function authorized(request) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Basic ")) return false;
  let user = "", pass = "";
  try {
    const [u, ...rest] = Buffer.from(auth.slice(6), "base64").toString("utf8").split(":");
    user = u;
    pass = rest.join(":");
  } catch { return false; }
  // Se comparan los dos siempre, para no dar pistas de cuál de ellos falla.
  const okUser = sameSecret(user, USER);
  const okPass = pass.length > 0 && sameSecret(pass, process.env.ADMIN_PASSWORD);
  return okUser && okPass;
}

export const plain = (body, status, extra = {}) =>
  new Response(body, { status, headers: { ...SECURITY, "Content-Type": "text/plain; charset=utf-8", ...extra } });

// Vuelve a una página del panel tras un formulario (303: el navegador la pide con GET).
export const goTo = (path, extra = {}) => new Response(null, { status: 303, headers: { ...SECURITY, Location: path, ...extra } });
export const html = (body) => new Response(body, { headers: { ...SECURITY, "Content-Type": "text/html; charset=utf-8" } });

// Un formulario enviado desde el propio panel: lo dice el navegador con Sec-Fetch-Site
// (todos los actuales) o, si no la manda, con la cabecera Origin.
function fromPanel(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  return sameOrigin(request);
}

// Todas las rutas del panel pasan por aquí: contraseña, base de datos y, en los POST, que vengan de la propia web.
export async function guarded(request, handler) {
  if (!process.env.ADMIN_PASSWORD) return plain("Falta la contraseña: vercel env add ADMIN_PASSWORD production", 503);
  const sql = db();
  if (!sql) return plain("Falta la base de datos (DATABASE_URL). Mira README.md, apartado Backoffice.", 503);

  if (!authorized(request)) {
    if (request.headers.get("Authorization") && failed(ipOf(request))) return plain("Demasiados intentos. Prueba dentro de 15 minutos.", 429);
    return plain("Necesitas la contraseña del backoffice.", 401, { "WWW-Authenticate": 'Basic realm="Backoffice", charset="UTF-8"' });
  }
  if (request.method === "POST" && !fromPanel(request)) return plain("Solo se aceptan cambios desde el propio panel.", 403);
  try {
    return await handler(sql, request);
  } catch (err) {
    console.error(err);
    return plain("Algo ha fallado en el servidor. Vuelve atrás e inténtalo de nuevo.", 500);
  }
}

// ---------- Datos ----------

// Postgres devuelve COUNT y BIGINT como texto: se pasan a número en la propia consulta.
async function load(sql, days) {
  const since = Date.now() - days * 86400000;
  const all = (q) => sql.query(q, [since]);
  const [totals] = await all(
    `SELECT COUNT(*)::int AS visits, ROUND(AVG(NULLIF(duration, 0)))::int AS "avgSecs" FROM visits WHERE ts >= $1`);
  const [chatTotals] = await all(
    `SELECT COUNT(*)::int AS chats, COALESCE(SUM(turns), 0)::int AS questions, COUNT(DISTINCT visit_id)::int AS "visitsWithChat",
            (SELECT COUNT(*)::int FROM chats) AS "allChats"
     FROM chats WHERE updated >= $1`);
  const [sources] = await all(
    `SELECT COUNT(*) FILTER (WHERE source = 'ai')::int AS ai, COUNT(*) FILTER (WHERE source = 'local')::int AS local,
            COUNT(*) FILTER (WHERE source = 'fallback')::int AS fallback
     FROM messages WHERE role = 'assistant' AND ts >= $1`);
  const group = (col) => all(
    `SELECT ${col} AS k, COUNT(*)::int AS n FROM visits WHERE ts >= $1 GROUP BY 1 ORDER BY n DESC LIMIT 10`);
  const [perDay, refs, countries, cities, devices, systems, langs, sections, clicks, chats, messages, unanswered] = await Promise.all([
    all("SELECT day AS k, COUNT(*)::int AS n FROM visits WHERE ts >= $1 GROUP BY day"),
    group("CASE WHEN src != '' THEN src || ' (enlace)' WHEN ref != '' THEN ref ELSE 'Directo' END"),
    group("country"),
    group("CASE WHEN city != '' THEN city ELSE 'Desconocida' END"),
    group("device"),
    group("CASE WHEN os != '' THEN os ELSE 'Desconocido' END"),
    group("lang"),
    all("SELECT name AS k, COUNT(*)::int AS n FROM events WHERE kind = 'section' AND ts >= $1 GROUP BY name"),
    all("SELECT name AS k, COUNT(*)::int AS n FROM events WHERE kind = 'click' AND ts >= $1 GROUP BY name ORDER BY n DESC"),
    all(`SELECT id, started::float8 AS started, updated::float8 AS updated, lang, country, city, device, os, turns FROM chats
         WHERE updated >= $1 ORDER BY updated DESC LIMIT ${CHAT_LIMIT}`),
    all(`SELECT m.chat_id, m.ts::float8 AS ts, m.role, m.text, m.source FROM messages m
         JOIN (SELECT id FROM chats WHERE updated >= $1 ORDER BY updated DESC LIMIT ${CHAT_LIMIT}) c ON c.id = m.chat_id
         ORDER BY m.ts`),
    // Preguntas que acabaron en «Esa no la tengo preparada»: la pregunta va 1 ms antes que su respuesta.
    all(`SELECT MIN(u.text) AS k, COUNT(*)::int AS n, MAX(a.ts)::float8 AS last FROM messages a
         JOIN messages u ON u.chat_id = a.chat_id AND u.ts = a.ts - 1 AND u.role = 'user'
         WHERE a.role = 'assistant' AND a.source = 'fallback' AND a.ts >= $1
         GROUP BY lower(trim(u.text)) ORDER BY last DESC LIMIT 100`),
  ]);
  const byChat = new Map(chats.map((c) => [c.id, { ...c, messages: [] }]));
  for (const m of messages) byChat.get(m.chat_id)?.messages.push(m);
  return { days, since, totals, chatTotals, sources, perDay, refs, countries, cities, devices, systems, langs, sections, clicks, unanswered, chats: [...byChat.values()] };
}

// ---------- Estructura común de las páginas ----------

const STYLE = `:root{--bg:#f3f3f3;--surface:#fff;--text:#141414;--muted:#5c5c64;--line:#e2e2e5;--accent:#c98a12;--soft:#c98a1222;--danger:#b3261e;--danger-soft:#b3261e1f;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#0d0d0f;--surface:#17171a;--text:#f3f3f3;--muted:#a0a0a8;--line:#2a2a2f;--accent:#f2b84b;--soft:#f2b84b22;--danger:#ff8a80;--danger-soft:#ff8a8024}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 "Geist","Inter",system-ui,sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:28px 20px 64px}
header{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin-bottom:28px}
h1{margin:0;font-size:1.5rem;letter-spacing:-.02em;display:flex;align-items:center;gap:12px}
h1 svg{width:46px;height:auto}
nav{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}
.tabs{margin-left:0;gap:4px}.tabs a{border-color:transparent;color:var(--muted);font-weight:550}.tabs a[aria-current]{background:var(--soft);border-color:transparent;color:var(--text);font-weight:600}
nav a{padding:7px 13px;border-radius:999px;border:1px solid var(--line);color:var(--text);text-decoration:none;font-size:.88rem}
nav a[aria-current]{background:var(--accent);border-color:var(--accent);color:#141414;font-weight:600}
nav a.json{border-style:dashed}
h2{font-size:1rem;margin:0 0 14px;letter-spacing:-.01em}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:12px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px 20px}
.kpi b{display:block;font-size:1.9rem;letter-spacing:-.03em;line-height:1.1}.kpi span{color:var(--muted);font-size:.85rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:12px}
.chart{display:flex;align-items:flex-end;gap:3px;height:150px;border-bottom:1px solid var(--line)}
.chart span{flex:1;background:var(--accent);border-radius:4px 4px 0 0;min-width:2px}
.chart__axis{display:flex;justify-content:space-between;color:var(--muted);font-size:.8rem;margin-top:6px}
.bars{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.bars li{display:grid;grid-template-columns:1fr auto;gap:2px 10px;font-size:.9rem}
.bars__n small{color:var(--muted);margin-left:8px;font-size:.78rem}
.bars__track{grid-column:1/-1;height:6px;border-radius:99px;background:var(--soft);overflow:hidden}
.bars__track span{display:block;height:100%;background:var(--accent);border-radius:99px}
.empty{color:var(--muted);margin:0}
.conv{border-top:1px solid var(--line)}.conv:first-of-type{border-top:0}
.conv summary{cursor:pointer;padding:12px 0;list-style:none;display:grid;gap:2px}
.conv summary::-webkit-details-marker{display:none}
.conv summary:hover .conv__q{color:var(--accent)}
.conv__q{font-weight:550}.conv__meta{color:var(--muted);font-size:.82rem}
.missed{margin:0;padding:0;list-style:none}.missed li{display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-top:1px solid var(--line)}.missed li:first-child{border-top:0}.missed small{color:var(--muted);white-space:nowrap}
.tag{font-size:.7rem;padding:1px 6px;border-radius:99px;background:var(--soft);color:var(--text)}
.msgs{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:8px}
.msg{max-width:78%;padding:9px 13px;border-radius:14px;background:var(--bg);border:1px solid var(--line)}
.msg--user{justify-self:end;background:var(--soft);border-color:transparent}
.msg__who{display:block;font-size:.72rem;color:var(--muted);margin-bottom:2px}
.msg p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.note{color:var(--muted);font-size:.82rem;margin-top:24px}
.btn{font:inherit;font-size:.88rem;line-height:1.2;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--text);cursor:pointer;text-decoration:none;display:inline-block}
.btn:hover{border-color:var(--accent)}.btn:active{transform:translateY(1px)}.btn[disabled]{opacity:.5;cursor:not-allowed}
.btn--primary{background:var(--accent);border-color:var(--accent);color:#141414;font-weight:600}
.btn--danger{color:var(--danger);border-color:var(--danger)}
.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
.confirm{display:inline-block}.confirm summary{list-style:none}.confirm summary::-webkit-details-marker{display:none}
.confirm[open]{display:block;width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;margin-top:4px}
.confirm p{margin:10px 0}
.wait{position:fixed;inset:0;z-index:10;display:grid;place-items:center;background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(6px)}
.wait[hidden]{display:none}
.wait__box{display:grid;justify-items:center;gap:6px;padding:32px 36px;border-radius:20px;background:var(--surface);border:1px solid var(--line);box-shadow:0 20px 60px #0003;max-width:min(420px,90vw);text-align:center}
.wait__logo{width:120px;height:auto;margin-bottom:10px;overflow:visible}
.wait__bar{transform-box:fill-box;transform-origin:center;animation:wait-bar 1.4s cubic-bezier(.65,0,.35,1) infinite}
.wait__jm{animation:wait-jm 1.4s ease-in-out infinite}
@keyframes wait-bar{0%,100%{transform:translateX(-14%) scaleX(.55)}50%{transform:translateX(14%) scaleX(.55)}}
@keyframes wait-jm{0%,100%{opacity:1}50%{opacity:.55}}
.wait__msg{margin:0;font-weight:600;font-size:1.05rem}
.wait__hint{margin:0;color:var(--muted);font-size:.85rem}
@media (prefers-reduced-motion:reduce){.wait__bar,.wait__jm{animation:none}}
.flash{padding:12px 16px;border-radius:12px;background:var(--soft);margin-bottom:16px}.flash--error{background:var(--danger-soft)}
.head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;margin-bottom:14px}.head h2{margin:0}
label{display:block;font-weight:550;margin-bottom:6px}
input[type=text],textarea{width:100%;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
textarea{min-height:300px;resize:vertical;line-height:1.55}
.hint{color:var(--muted);font-size:.82rem;margin:6px 0 0}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (max-width:640px){nav{margin-left:0}.msg{max-width:92%}}
`;

// Pantalla de espera: el logo con la barra ámbar barriendo, y el mensaje del botón pulsado.
const WAIT = `<div id="wait" class="wait" hidden role="status" aria-live="polite">
  <div class="wait__box">
    <svg class="wait__logo" viewBox="-34 -8 174 100" aria-hidden="true">
      <path class="wait__bar" d="M34 0L106 0L112.1 15L27.9 15Z" fill="var(--accent)"/>
      <path class="wait__jm" d="M25.5 21L114.5 21L140 84L111 84L92 37L84 37L84 84L56 84L56 37L48 37L29 84L-34 84L-19.4 48L0.6 48L-6.7 66L7.3 66Z" fill="currentColor"/>
    </svg>
    <p id="wait-msg" class="wait__msg">Un momento…</p>
    <p class="wait__hint">No cierres ni recargues la página.</p>
  </div>
</div>`;

const LOGO = `<svg viewBox="-34 0 174 84" aria-hidden="true"><path d="M34 0L106 0L112.1 15L27.9 15Z" fill="var(--accent)"/><path d="M25.5 21L114.5 21L140 84L111 84L92 37L84 37L84 84L56 84L56 37L48 37L29 84L-34 84L-19.4 48L0.6 48L-6.7 66L7.3 66Z" fill="currentColor"/></svg>`;

// active: "stats" | "linkedin"; extra: lo que va a la derecha de la cabecera.
export function layout(active, extra, content) {
  const tab = (key, href, label) => `<a href="${href}"${key === active ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=2"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=2">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/admin.webmanifest">
<meta name="theme-color" content="#0d0d0f"><meta name="apple-mobile-web-app-title" content="Backoffice"><title>${active === "linkedin" ? "Mi LinkedIn" : "Estadísticas"} · Backoffice</title>
<style>
${STYLE}</style></head><body><div class="wrap">
<header>
  <h1>${LOGO}Backoffice</h1>
  <nav class="tabs" aria-label="Secciones">${tab("stats", "/admin", "Estadísticas")}${tab("linkedin", "/admin/linkedin", "Mi LinkedIn")}</nav>
  ${extra}
</header>
${content}
</div>
${WAIT}
<script>${WAIT_SCRIPT}</script>
</body></html>`;
}

// Aviso tras un cambio: { text, error }.
export const flash = (n) => (n?.text ? `<p class="flash${n.error ? " flash--error" : ""}" role="status">${esc(n.text)}</p>` : "");

// ---------- Página ----------

const fmtDate = (ts) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(ts);
const fmtDay = (day) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${day}T00:00:00Z`));
const fmtSecs = (s) => (!s ? "—" : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim());
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

let regions;
const country = (code) => {
  if (!code) return "Desconocido";
  try { regions ??= new Intl.DisplayNames(["es"], { type: "region" }); return regions.of(code) || code; }
  catch { return code; }
};
const LANGS = { es: "Español", en: "Inglés" };
const DEVICE_LABEL = { "móvil": "Móvil", tablet: "Tablet", ordenador: "Ordenador", "": "Desconocido" };

function bars(rows, total, label = (k) => k) {
  if (!rows.length) return `<p class="empty">Sin datos todavía.</p>`;
  return `<ul class="bars">${rows.map((r) => `
    <li><span class="bars__k">${esc(label(r.k))}</span><span class="bars__n">${r.n}<small>${pct(r.n, total)}%</small></span>
    <span class="bars__track"><span style="width:${Math.max(pct(r.n, total), 2)}%"></span></span></li>`).join("")}</ul>`;
}

function daily(perDay, days) {
  const counts = new Map(perDay.map((r) => [r.k, r.n]));
  const n = Math.min(days, 90); // más de 90 barras no se leen
  const list = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = madridDay(Date.now() - i * 86400000);
    list.push({ day, n: counts.get(day) || 0 });
  }
  const max = Math.max(1, ...list.map((d) => d.n));
  return `<div class="chart" role="img" aria-label="Visitas por día">${list.map((d) =>
    `<span title="${esc(fmtDay(d.day))}: ${d.n} ${d.n === 1 ? "visita" : "visitas"}" style="height:${Math.max((d.n / max) * 100, d.n ? 4 : 1)}%"></span>`).join("")}</div>
    <div class="chart__axis"><span>${esc(fmtDay(list[0].day))}</span><span>Hoy</span></div>`;
}

function chatItem(c, days) {
  const first = c.messages.find((m) => m.role === "user")?.text || "(sin preguntas)";
  const missed = c.messages.filter((m) => m.source === "fallback").length;
  const meta = [country(c.country), c.city, DEVICE_LABEL[c.device] ?? c.device, c.os, LANGS[c.lang] ?? c.lang].filter(Boolean).join(" · ");
  return `<details class="conv">
    <summary>
      <span class="conv__q">${esc(first.length > 110 ? `${first.slice(0, 110)}…` : first)}</span>
      <span class="conv__meta">${esc(fmtDate(c.updated))} · ${c.turns} ${c.turns === 1 ? "pregunta" : "preguntas"} · ${esc(meta)}${missed ? ` · <b class="tag">${missed} sin respuesta</b>` : ""}</span>
    </summary>
    <ol class="msgs">${c.messages.map((m) => `
      <li class="msg msg--${m.role === "user" ? "user" : "bot"}">
        <span class="msg__who">${m.role === "user" ? "Visitante" : m.source === "fallback" ? "Sin respuesta preparada" : m.source === "ai" ? "Respuesta preparada · elegida por IA" : "Respuesta preparada"}</span>
        <p>${esc(m.text)}</p>
      </li>`).join("")}</ol>
    <form method="post" action="/admin/chats/borrar" class="actions" style="margin:0 0 16px">
      <input type="hidden" name="id" value="${esc(c.id)}"><input type="hidden" name="dias" value="${days}">
      <button class="btn btn--danger">Borrar esta conversación</button>
    </form>
  </details>`;
}

function page(d) {
  const v = d.totals.visits || 0;
  const sectionCounts = new Map(d.sections.map((r) => [r.k, r.n]));
  const missed = d.sources?.fallback || 0;
  const kpis = [
    ["Visitas", v],
    ["Tiempo medio", fmtSecs(d.totals.avgSecs)],
    ["Visitas que usan el chat", `${pct(d.chatTotals.visitsWithChat, v)}%`],
    ["Conversaciones", d.chatTotals.chats],
    ["Preguntas al chat", d.chatTotals.questions],
  ];
  const periods = `<nav aria-label="Periodo">${PERIODS.map((p) => `<a href="?dias=${p}"${p === d.days ? ' aria-current="page"' : ""}>${p === 365 ? "1 año" : `${p} días`}</a>`).join("")}
    <a class="json" href="/admin/datos.json?dias=${d.days}">Descargar JSON</a></nav>`;
  return layout("stats", periods, `${flash(d.notice)}

<section class="kpis">${kpis.map(([k, val]) => `<div class="card kpi"><b>${esc(val)}</b><span>${esc(k)}</span></div>`).join("")}</section>

<section class="card" style="margin-bottom:12px"><h2>Visitas por día</h2>${daily(d.perDay, d.days)}</section>

<section class="grid">
  <div class="card"><h2>De dónde llegan</h2>${bars(d.refs, v)}</div>
  <div class="card"><h2>Hasta dónde bajan</h2>${bars(v ? SECTIONS.map(([k]) => ({ k, n: sectionCounts.get(k) || 0 })) : [], v, (k) => Object.fromEntries(SECTIONS)[k])}</div>
  <div class="card"><h2>Qué pulsan</h2>${bars(d.clicks, v, (k) => CLICKS[k] || k)}</div>
</section>
<section class="grid">
  <div class="card"><h2>Países</h2>${bars(d.countries, v, country)}</div>
  <div class="card"><h2>Ciudades <small style="color:var(--muted);font-weight:400">· aproximadas</small></h2>${bars(d.cities, v)}</div>
  <div class="card"><h2>Idioma de la web</h2>${bars(d.langs, v, (k) => LANGS[k] ?? k)}</div>
</section>
<section class="grid">
  <div class="card"><h2>Dispositivo</h2>${bars(d.devices, v, (k) => DEVICE_LABEL[k] ?? k)}</div>
  <div class="card"><h2>Sistema operativo</h2>${bars(d.systems, v)}</div>
</section>

<section class="card">
  <h2>Preguntas sin respuesta preparada${missed ? ` <small style="color:var(--muted);font-weight:400">· ${missed} en este periodo</small>` : ""}</h2>
  <p class="note" style="margin-top:0">Lo que preguntan y el chat no sabe contestar. Sirve para decidir qué respuestas añadir.</p>
  ${d.unanswered.length ? `<ol class="missed">${d.unanswered.map((u) => `<li><span>${esc(u.k)}</span><small>${u.n > 1 ? `${u.n} veces · ` : ""}${esc(fmtDate(u.last))}</small></li>`).join("")}</ol>` : `<p class="empty">Ninguna: todas las preguntas tuvieron respuesta.</p>`}
</section>

<section class="card">
  <div class="head"><h2>Conversaciones del chat</h2>
  ${d.chatTotals.allChats ? `<details class="confirm"><summary class="btn btn--danger">Borrar todas…</summary>
    <form method="post" action="/admin/chats/borrar"><p>Se borrarán las ${d.chatTotals.allChats} conversaciones guardadas, de cualquier fecha. No se puede deshacer. Las visitas no se tocan.</p>
    <input type="hidden" name="todas" value="1"><input type="hidden" name="dias" value="${d.days}">
    <button class="btn btn--danger">Sí, borrar todas</button></form></details>` : ""}</div>
  ${d.chats.length ? d.chats.map((c) => chatItem(c, d.days)).join("") : `<p class="empty">Todavía nadie ha usado el chat en este periodo.</p>`}
  ${d.chats.length === CHAT_LIMIT ? `<p class="note">Se muestran las ${CHAT_LIMIT} más recientes. El resto está en el JSON.</p>` : ""}
</section>

<p class="note">Sin cookies ni IPs: cada visita tiene un identificador aleatorio que solo dura mientras la página está abierta. No se cuentan los robots ni las visitas desde un navegador con <code>?notrack=1</code>. Los datos de más de un año se borran solos.</p>`);
}

// ---------- Rutas ----------

const NOTICES = {
  borrada: { text: "Conversación borrada." },
  borradas: { text: "Se han borrado todas las conversaciones." },
};
const daysOf = (v) => (PERIODS.includes(Number(v)) ? Number(v) : 30);

// GET /admin (api/admin.js)
export const statsPage = (request) => guarded(request, async (sql) => {
  const q = new URL(request.url).searchParams;
  const data = await load(sql, daysOf(q.get("dias")));
  return html(page({ ...data, notice: NOTICES[q.get("ok")] }));
});

// GET /admin/datos.json (api/admin-json.js)
export const statsJson = (request) => guarded(request, async (sql) => {
  const days = daysOf(new URL(request.url).searchParams.get("dias"));
  const data = await load(sql, days);
  return new Response(JSON.stringify(data, null, 2), {
    headers: { ...SECURITY, "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="backoffice-${madridDay(Date.now())}-${days}dias.json"` },
  });
});

// POST /admin/chats/borrar (api/admin-chats.js): una conversación (id) o todas (todas=1).
export const deleteChats = (request) => guarded(request, async (sql) => {
  const form = await request.formData();
  const days = daysOf(form.get("dias"));
  if (form.get("todas") === "1") {
    await sql.transaction([sql.query("DELETE FROM messages"), sql.query("DELETE FROM chats")]);
    return goTo(`/admin?dias=${days}&ok=borradas`);
  }
  const id = String(form.get("id") || "");
  if (!/^[a-z0-9-]{8,40}$/i.test(id)) return plain("Conversación no válida.", 400);
  await sql.transaction([
    sql.query("DELETE FROM messages WHERE chat_id = $1", [id]),
    sql.query("DELETE FROM chats WHERE id = $1", [id]),
  ]);
  return goTo(`/admin?dias=${days}&ok=borrada`);
});
