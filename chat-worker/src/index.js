// Worker de Cloudflare del portfolio. Rutas:
//   POST /chat (o /)   chat con IA (chat.js)
//   POST /track        visitas, secciones vistas y clics de la web (store.js)
//   POST /log          preguntas y respuestas del chat (store.js)
//   GET  /admin        backoffice con contraseña; /admin/datos.json lo da todo en JSON (admin.js)
// Y cada noche borra los datos de más de un año (cron en wrangler.toml).

import { handleAdmin } from "./admin.js";
import { handleChat } from "./chat.js";
import { allowedOrigin, cors, json } from "./http.js";
import { cleanup, handleLog, handleTrack } from "./store.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return handleAdmin(request, env, url);

    const headers = cors(request.headers.get("Origin") || "", env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "method" }, 405, headers);
    if (!allowedOrigin(request, env)) return json({ error: "origin" }, 403, headers);

    try {
      switch (url.pathname) {
        case "/":
        case "/chat": return await handleChat(request, env, headers);
        case "/track": return await handleTrack(request, env, headers);
        case "/log": return await handleLog(request, env, headers);
        default: return json({ error: "not found" }, 404, headers);
      }
    } catch (err) {
      console.error(err);
      return json({ error: "server" }, 500, headers);
    }
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(cleanup(env));
  },
};
