// Backoffice, pestaña «Mi LinkedIn» (/admin/linkedin):
// - Cada lunes la IA prepara un borrador (texto + imagen) y también se puede pedir uno al momento.
// - Jose lo revisa: puede editar el texto, pedir otra imagen, descartarlo o publicarlo.
// - Nada se publica en LinkedIn sin pulsar «Sí, publicar ahora».

import { esc, flash, goTo, guarded, html, layout, plain, SECURITY } from "./admin.js";
import { authorizeUrl, configured, connect, disconnect, getConnection, newState, publish, redirectUri } from "./linkedin.js";
import { drawImage, IMAGE_MODEL, MAX_CHARS, writePost } from "./writer.js";

const PAGE = "/admin/linkedin";
const MAX_PENDING = 3; // la programación semanal no crea más si ya hay estos pendientes
const STATE_COOKIE = "li_state";

const fmtDate = (ts) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(ts);
const fmtDay = (ts) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "long", year: "numeric" }).format(ts);

// ---------- Borradores ----------

// Crea un borrador nuevo. Si la imagen falla, el borrador se guarda igual con el aviso.
export async function createDraft(sql, topic = "") {
  const recent = (await sql.query("SELECT topic FROM linkedin_posts WHERE topic != '' ORDER BY created DESC LIMIT 15")).map((r) => r.topic);
  const post = await writePost({ topic, recent });
  let image = null, error = null;
  try { image = await drawImage(post.imagePrompt); }
  catch (err) { error = `No se ha podido crear la imagen: ${err.message}`; }
  const [row] = await sql.query(
    `INSERT INTO linkedin_posts (created, topic, text, image, image_type, image_alt, image_prompt, model, error)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [Date.now(), post.topic, post.text, image?.b64 ?? null, image?.type ?? null, post.alt, post.imagePrompt, `${post.model} + ${IMAGE_MODEL}`, error],
  );
  return row.id;
}

// Programación semanal (api/linkedin-semanal.js): un borrador, salvo que ya haya varios sin revisar.
export async function weeklyDraft(sql) {
  const [{ n }] = await sql.query("SELECT COUNT(*)::int AS n FROM linkedin_posts WHERE status = 'draft'");
  if (n >= MAX_PENDING) return console.log(`linkedin: ${n} borradores pendientes, esta semana no se crea otro`);
  const id = await createDraft(sql);
  console.log(`linkedin: borrador ${id} creado`);
}

// ---------- Página ----------

const NOTICES = {
  creado: "Borrador creado. Revísalo abajo antes de publicarlo.",
  guardado: "Cambios guardados.",
  imagen: "Imagen nueva creada.",
  descartado: "Borrador descartado.",
  publicado: "Publicado en LinkedIn.",
  conectado: "LinkedIn conectado.",
  desconectado: "LinkedIn desconectado.",
};
const ERRORS = {
  config: "Falta configurar la app de LinkedIn (LINKEDIN_CLIENT_ID y LINKEDIN_CLIENT_SECRET en Vercel).",
  estado: "La conexión con LinkedIn ha caducado o no viene de este panel. Vuelve a pulsar «Conectar con LinkedIn».",
  cancelado: "Has cancelado la conexión con LinkedIn.",
  largo: `El texto pasa de ${MAX_CHARS} caracteres, el máximo de LinkedIn. Recórtalo y vuelve a intentarlo.`,
  vacio: "El texto está vacío.",
  noexiste: "Ese borrador ya no existe.",
};

function connectionCard(conn, request) {
  if (!configured()) {
    return `<section class="card"><h2>Conexión con LinkedIn</h2>
      <p class="empty">Falta configurar la app de LinkedIn. Cuando estén <code>LINKEDIN_CLIENT_ID</code> y <code>LINKEDIN_CLIENT_SECRET</code> en Vercel, aquí aparecerá el botón para conectar tu cuenta.</p>
      <p class="hint">Dirección de retorno para la app de LinkedIn: <code>${esc(redirectUri(request))}</code></p></section>`;
  }
  if (!conn) {
    return `<section class="card"><h2>Conexión con LinkedIn</h2>
      <p>Conecta tu cuenta para poder publicar desde aquí. LinkedIn da un permiso de 60 días; después habrá que reconectar con un clic.</p>
      <div class="actions"><a class="btn btn--primary" href="${PAGE}/conectar">Conectar con LinkedIn</a></div></section>`;
  }
  const daysLeft = Math.ceil((conn.expires - Date.now()) / 86400000);
  const status = conn.expired
    ? `<p class="flash flash--error">El permiso caducó el ${esc(fmtDay(conn.expires))}. Vuelve a conectar para poder publicar.</p>`
    : `<p>Conectado como <b>${esc(conn.name || "tu cuenta")}</b>. El permiso dura hasta el ${esc(fmtDay(conn.expires))}${daysLeft <= 10 ? ` <b class="tag">quedan ${daysLeft} ${daysLeft === 1 ? "día" : "días"}</b>` : ""}.</p>`;
  return `<section class="card"><h2>Conexión con LinkedIn</h2>${status}
    <div class="actions"><a class="btn${conn.expired ? " btn--primary" : ""}" href="${PAGE}/conectar">Volver a conectar</a>
    <details class="confirm"><summary class="btn">Desconectar…</summary>
      <form method="post" action="${PAGE}"><p>Se borra el permiso guardado. Los borradores se quedan.</p>
      <button class="btn btn--danger" name="accion" value="desconectar">Sí, desconectar</button></form></details></div></section>`;
}

function draftCard(p, canPublish) {
  const chars = p.text.length;
  return `<article class="card post" id="borrador-${p.id}">
    <div class="post__media">
      ${p.has_image ? `<img src="${PAGE}/imagen?id=${p.id}" alt="${esc(p.image_alt)}" width="1024" height="1024">` : `<div class="post__noimg">Sin imagen</div>`}
      <p class="hint">${esc(p.image_alt || "")}</p>
    </div>
    <form method="post" action="${PAGE}">
      <input type="hidden" name="id" value="${p.id}">
      <label for="texto-${p.id}">${esc(p.topic || "Borrador")}</label>
      <textarea id="texto-${p.id}" name="texto" maxlength="${MAX_CHARS}" required>${esc(p.text)}</textarea>
      <p class="hint">${chars} de ${MAX_CHARS} caracteres · creado el ${esc(fmtDate(Number(p.created)))}</p>
      ${p.error ? `<p class="flash flash--error">${esc(p.error)}</p>` : ""}
      <div class="actions">
        <button class="btn" name="accion" value="guardar">Guardar cambios</button>
        <button class="btn" name="accion" value="imagen" data-wait="Dibujando otra imagen…">Otra imagen</button>
        <details class="confirm"><summary class="btn btn--primary">Publicar en LinkedIn…</summary>
          ${canPublish
            ? `<p>Se publicará ahora en tu perfil, visible para todo el mundo, con el texto de arriba (también los cambios sin guardar)${p.has_image ? " y la imagen" : ""}.</p>
               <button class="btn btn--primary" name="accion" value="publicar" data-wait="Publicando en LinkedIn…">Sí, publicar ahora</button>`
            : `<p>Primero conecta tu cuenta de LinkedIn (arriba).</p>`}
        </details>
        <details class="confirm"><summary class="btn btn--danger">Descartar…</summary>
          <p>Se borra el borrador y su imagen. No se puede deshacer.</p>
          <button class="btn btn--danger" name="accion" value="descartar" formnovalidate>Sí, descartar</button>
        </details>
      </div>
    </form>
  </article>`;
}

const PAGE_STYLE = `<style>
.post{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:24px;margin-bottom:12px;align-items:start}
.post img{width:100%;height:auto;border-radius:12px;display:block;border:1px solid var(--line)}
.post__noimg{aspect-ratio:1;border-radius:12px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--muted)}
.post label{font-size:1.02rem}
.published{list-style:none;margin:0;padding:0}
.published li{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid var(--line)}
.published li:first-child{border-top:0}.published small{color:var(--muted);white-space:nowrap}
.published a{color:var(--text)}
.new{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end}
@media (max-width:760px){.post,.new{grid-template-columns:1fr}}
</style>`;

async function linkedinPage(sql, request) {
  const q = new URL(request.url).searchParams;
  const conn = await getConnection(sql);
  const canPublish = Boolean(conn && !conn.expired);
  const drafts = await sql.query(
    `SELECT id, created::float8 AS created, topic, text, image_alt, error, image IS NOT NULL AS has_image
     FROM linkedin_posts WHERE status = 'draft' ORDER BY created DESC`);
  const published = await sql.query(
    `SELECT id, published::float8 AS published, topic, text, post_urn FROM linkedin_posts
     WHERE status = 'published' ORDER BY published DESC LIMIT 50`);

  const err = q.get("error");
  const notice = NOTICES[q.get("ok")] ? { text: NOTICES[q.get("ok")] }
    : err ? { text: ERRORS[err] || err.slice(0, 300), error: true } : null;

  return html(layout("linkedin", "", `${PAGE_STYLE}${flash(notice)}
${connectionCard(conn, request)}

<section class="card" style="margin-top:12px">
  <h2>Nuevo borrador</h2>
  <form method="post" action="${PAGE}" class="new">
    <div><label for="tema">Tema (opcional)</label>
    <input type="text" id="tema" name="tema" maxlength="200" placeholder="Por ejemplo: cómo revisar código sin frenar al equipo">
    <p class="hint">Si lo dejas vacío, la IA elige uno distinto a los anteriores. Tarda alrededor de medio minuto.</p></div>
    <button class="btn btn--primary" name="accion" value="crear" data-wait="La IA está escribiendo el post y dibujando la imagen. Tarda unos 20 segundos…" style="margin-bottom:26px">Crear borrador</button>
  </form>
  <p class="hint">Cada lunes a las 9:00 se crea uno solo, salvo que ya tengas ${MAX_PENDING} sin revisar.</p>
</section>

<h2 style="margin:28px 0 12px">Pendientes de revisar${drafts.length ? ` (${drafts.length})` : ""}</h2>
${drafts.length ? drafts.map((p) => draftCard(p, canPublish)).join("") : `<section class="card"><p class="empty">No hay borradores pendientes.</p></section>`}

<section class="card" style="margin-top:12px">
  <h2>Publicados</h2>
  ${published.length ? `<ul class="published">${published.map((p) => `<li>
    <span>${esc(p.topic || p.text.split("\n")[0].slice(0, 90))}</span>
    <small>${esc(fmtDay(p.published))}${p.post_urn ? ` · <a href="https://www.linkedin.com/feed/update/${esc(p.post_urn)}/" target="_blank" rel="noopener">Ver en LinkedIn</a>` : ""}</small></li>`).join("")}</ul>`
    : `<p class="empty">Todavía no has publicado nada desde aquí.</p>`}
</section>`));
}

// ---------- Acciones (POST /admin/linkedin) ----------

async function action(sql, request) {
  const form = await request.formData();
  const accion = String(form.get("accion") || "");

  if (accion === "crear") {
    const id = await createDraft(sql, String(form.get("tema") || "").trim().slice(0, 200));
    return goTo(`${PAGE}?ok=creado#borrador-${id}`);
  }
  if (accion === "desconectar") {
    await disconnect(sql);
    return goTo(`${PAGE}?ok=desconectado`);
  }

  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id <= 0) return plain("Borrador no válido.", 400);
  const [post] = await sql.query("SELECT id, topic, image, image_type, image_alt, image_prompt FROM linkedin_posts WHERE id = $1 AND status = 'draft'", [id]);
  if (!post) return goTo(`${PAGE}?error=noexiste`);

  if (accion === "descartar") {
    await sql.query("DELETE FROM linkedin_posts WHERE id = $1", [id]);
    return goTo(`${PAGE}?ok=descartado`);
  }

  // El resto guarda antes el texto, para no perder lo editado.
  const text = String(form.get("texto") || "").replace(/\r\n/g, "\n").trim();
  if (!text) return goTo(`${PAGE}?error=vacio#borrador-${id}`);
  if (text.length > MAX_CHARS) return goTo(`${PAGE}?error=largo#borrador-${id}`);
  await sql.query("UPDATE linkedin_posts SET text = $1 WHERE id = $2", [text, id]);

  if (accion === "guardar") return goTo(`${PAGE}?ok=guardado#borrador-${id}`);

  if (accion === "imagen") {
    try {
      const img = await drawImage(post.image_prompt || post.topic);
      await sql.query("UPDATE linkedin_posts SET image = $1, image_type = $2, error = NULL WHERE id = $3", [img.b64, img.type, id]);
      return goTo(`${PAGE}?ok=imagen#borrador-${id}`);
    } catch (err) {
      return goTo(`${PAGE}?error=${encodeURIComponent(err.message)}#borrador-${id}`);
    }
  }

  if (accion === "publicar") {
    try {
      const conn = await getConnection(sql);
      const { urn } = await publish(conn, { text, image: post.image, imageType: post.image_type, alt: post.image_alt, title: post.topic });
      await sql.query("UPDATE linkedin_posts SET status = 'published', published = $1, post_urn = $2, error = NULL WHERE id = $3", [Date.now(), urn, id]);
      return goTo(`${PAGE}?ok=publicado`);
    } catch (err) {
      await sql.query("UPDATE linkedin_posts SET error = $1 WHERE id = $2", [`No se ha publicado: ${err.message}`, id]);
      return goTo(`${PAGE}?error=${encodeURIComponent(`No se ha publicado: ${err.message}`)}#borrador-${id}`);
    }
  }
  return plain("Acción no válida.", 400);
}

// ---------- Rutas ----------

// GET y POST /admin/linkedin (api/admin-linkedin.js)
export const linkedinGet = (request) => guarded(request, linkedinPage);
export const linkedinPost = (request) => guarded(request, action);

// GET /admin/linkedin/imagen?id= (api/admin-linkedin-imagen.js)
export const linkedinImage = (request) => guarded(request, async (sql) => {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return plain("Imagen no válida.", 400);
  const [row] = await sql.query("SELECT image, image_type FROM linkedin_posts WHERE id = $1", [id]);
  if (!row?.image) return plain("Sin imagen.", 404);
  return new Response(Buffer.from(row.image, "base64"), {
    headers: { ...SECURITY, "Content-Type": row.image_type || "image/jpeg", "Cache-Control": "private, max-age=300" },
  });
});

// GET /admin/linkedin/conectar (api/admin-linkedin-conectar.js): lleva a LinkedIn a dar permiso.
export const linkedinConnect = (request) => guarded(request, async () => {
  if (!configured()) return goTo(`${PAGE}?error=config`);
  const state = newState();
  return new Response(null, {
    status: 302,
    headers: {
      ...SECURITY,
      Location: authorizeUrl(request, state),
      "Set-Cookie": `${STATE_COOKIE}=${state}; Path=${PAGE}; Max-Age=900; HttpOnly; Secure; SameSite=Lax`,
    },
  });
});

// GET /admin/linkedin/callback (api/admin-linkedin-callback.js): LinkedIn vuelve aquí tras dar permiso.
export const linkedinCallback = (request) => guarded(request, async (sql) => {
  const q = new URL(request.url).searchParams;
  const clear = { "Set-Cookie": `${STATE_COOKIE}=; Path=${PAGE}; Max-Age=0; HttpOnly; Secure; SameSite=Lax` };
  if (q.get("error")) return goTo(`${PAGE}?error=cancelado`, clear);
  const cookie = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(`${STATE_COOKIE}=`))?.slice(STATE_COOKIE.length + 1);
  if (!cookie || cookie !== q.get("state") || !q.get("code")) return goTo(`${PAGE}?error=estado`, clear);
  try {
    await connect(sql, request, q.get("code"));
    return goTo(`${PAGE}?ok=conectado`, clear);
  } catch (err) {
    return goTo(`${PAGE}?error=${encodeURIComponent(err.message)}`, clear);
  }
});
