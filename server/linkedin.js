// Mi LinkedIn: conexión con la cuenta de LinkedIn de Jose y publicación de posts con imagen.
//
// Usa los productos "Sign In with LinkedIn using OpenID Connect" y "Share on LinkedIn" de una app
// de LinkedIn (https://www.linkedin.com/developers/apps), con LINKEDIN_CLIENT_ID y
// LINKEDIN_CLIENT_SECRET en Vercel. LinkedIn da un permiso de 60 días sin renovación automática:
// al caducar, el panel pide volver a conectar.
//
// El permiso se guarda cifrado (AES-256-GCM) en la tabla settings, con una clave derivada del secreto de la app.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const API = "https://api.linkedin.com/v2";
const SCOPES = "openid profile w_member_social";

export const configured = () => Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET);

// Dirección a la que LinkedIn devuelve tras autorizar. Debe estar dada de alta en la app (pestaña Auth).
export function redirectUri(request) {
  if (process.env.LINKEDIN_REDIRECT_URI) return process.env.LINKEDIN_REDIRECT_URI;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  return `https://${host}/admin/linkedin/callback`;
}

// ---------- Permiso guardado ----------

const key = () => createHash("sha256").update(`linkedin-token:${process.env.LINKEDIN_CLIENT_SECRET}`).digest();

function seal(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
}

function unseal(text) {
  try {
    const [iv, tag, data] = text.split(".").map((p) => Buffer.from(p, "base64"));
    const decipher = createDecipheriv("aes-256-gcm", key(), iv);
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8"));
  } catch {
    return null; // cambió el secreto de la app o el dato está dañado: hay que volver a conectar
  }
}

// { token, expires, sub, name, connected, expired } o null si no hay conexión.
export async function getConnection(sql) {
  if (!configured()) return null;
  const [row] = await sql.query("SELECT value FROM settings WHERE key = 'linkedin'");
  const value = row && unseal(row.value);
  return value ? { ...value, expired: Date.now() >= value.expires } : null;
}

export const disconnect = (sql) => sql.query("DELETE FROM settings WHERE key = 'linkedin'");

// ---------- Autorización (OAuth 2.0) ----------

export const newState = () => randomBytes(16).toString("hex");

export function authorizeUrl(request, state) {
  const q = new URLSearchParams({
    response_type: "code",
    client_id: process.env.LINKEDIN_CLIENT_ID,
    redirect_uri: redirectUri(request),
    state,
    scope: SCOPES,
  });
  return `${AUTH_URL}?${q}`;
}

async function failure(res, what) {
  const detail = (await res.text()).slice(0, 300);
  console.error("linkedin", what, res.status, detail);
  if (res.status === 401) return new Error("LinkedIn ha rechazado el permiso: vuelve a conectar la cuenta.");
  if (res.status === 403) return new Error(`LinkedIn no deja ${what}: revisa que la app tenga el producto «Share on LinkedIn».`);
  if (res.status === 429) return new Error("LinkedIn ha limitado las peticiones por hoy. Prueba mañana.");
  return new Error(`LinkedIn ha fallado al ${what} (${res.status}).`);
}

// Cambia el código que devuelve LinkedIn por el permiso, averigua de quién es y lo guarda.
export async function connect(sql, request, code) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      redirect_uri: redirectUri(request),
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw await failure(res, "dar el permiso");
  const { access_token: token, expires_in: expiresIn } = await res.json();

  const me = await fetch(`${API}/userinfo`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!me.ok) throw await failure(me, "leer tu perfil");
  const { sub, name } = await me.json();

  const value = { token, sub, name: name || "", expires: Date.now() + (Number(expiresIn) || 5184000) * 1000, connected: Date.now() };
  await sql.query(
    `INSERT INTO settings (key, value, updated) VALUES ('linkedin', $1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated = EXCLUDED.updated`,
    [seal(value), Date.now()],
  );
  return value;
}

// ---------- Publicar ----------

// Publica en el perfil de Jose un post con texto y, si la hay, una imagen.
// Devuelve { urn, url } del post creado.
export async function publish(conn, { text, image, imageType, alt, title }) {
  if (!conn || conn.expired) throw new Error("LinkedIn no está conectado o el permiso ha caducado: vuelve a conectar.");
  const owner = `urn:li:person:${conn.sub}`;
  const headers = { Authorization: `Bearer ${conn.token}`, "X-Restli-Protocol-Version": "2.0.0" };

  let media = [];
  if (image) {
    // 1. Pedir a LinkedIn un sitio donde subir la imagen.
    const reg = await fetch(`${API}/assets?action=registerUpload`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        registerUploadRequest: {
          recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
          owner,
          serviceRelationships: [{ relationshipType: "OWNER", identifier: "urn:li:userGeneratedContent" }],
        },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!reg.ok) throw await failure(reg, "preparar la subida de la imagen");
    const { value } = await reg.json();
    const uploadUrl = value?.uploadMechanism?.["com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"]?.uploadUrl;
    if (!uploadUrl || !value.asset) throw new Error("LinkedIn no ha devuelto dónde subir la imagen.");

    // 2. Subir la imagen.
    const up = await fetch(uploadUrl, {
      method: "PUT",
      headers: { Authorization: `Bearer ${conn.token}`, "Content-Type": imageType || "image/jpeg" },
      body: Buffer.from(image, "base64"),
      signal: AbortSignal.timeout(60000),
    });
    if (!up.ok) throw await failure(up, "subir la imagen");

    media = [{
      status: "READY",
      media: value.asset,
      description: { text: (alt || "").slice(0, 300) },
      title: { text: (title || "").slice(0, 200) },
    }];
  }

  // 3. Crear el post.
  const res = await fetch(`${API}/ugcPosts`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      author: owner,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text },
          shareMediaCategory: media.length ? "IMAGE" : "NONE",
          ...(media.length ? { media } : {}),
        },
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw await failure(res, "publicar el post");
  const urn = res.headers.get("x-restli-id") || (await res.json().catch(() => ({}))).id || "";
  return { urn, url: urn ? `https://www.linkedin.com/feed/update/${urn}/` : "https://www.linkedin.com/in/me/recent-activity/all/" };
}
