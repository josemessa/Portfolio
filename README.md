Jose Manuel Mesa
Fullstack web Developer

josemesamarin@gmail.com

## Publicación

La web está en Vercel, en https://josemessa.dev (proyecto `portfolio` del equipo `messa8`).

- `npm run dev`: la web en local (sin estadísticas).
- `npm run deploy` (o `vercel deploy --prod`): publica la web y la API.
- La antigua dirección de GitHub Pages solo redirige a josemessa.dev (carpeta `github-pages/`, se publica con `npm run deploy:github`).
- `npm run cv`: vuelve a generar los PDF del CV en `public/`. Hay que lanzarlo a mano cuando cambien los textos del CV, porque Vercel no tiene Chrome.

## Backoffice

Visitas de la web y conversaciones del chat, en https://josemessa.dev/admin (usuario `josemessa` y contraseña).

- `api/`: las rutas (`/api/track`, `/api/log`, `/api/pick`, el panel y la limpieza nocturna).
- Chat: responde siempre con las respuestas de `src/chat/faq.js`. `/api/pick` pide a una IA (Vercel AI Gateway, `google/gemini-2.5-flash-lite`; se cambia con `AI_GATEWAY_MODEL`) que elija cuál encaja, sin redactar nada; las palabras clave quedan para insultos y bromas, y de respaldo si la IA no responde (la capa gratuita admite 5 peticiones por minuto). En el panel salen como «elegida por IA».
- `server/`: la lógica compartida y `schema.sql`, las tablas de la base de datos (Neon Postgres).
- Contraseña: variable `ADMIN_PASSWORD`. Para cambiarla: `vercel env rm ADMIN_PASSWORD production`, `vercel env add ADMIN_PASSWORD production` y volver a publicar.
- Tablas: `vercel env pull .env.local` y `npm run db:setup` (se puede repetir, no borra nada).
- Para que no cuenten tus propias visitas, abre la web una vez en cada navegador con `?notrack=1`. Con `?notrack=0` vuelve a contar.
- Los datos de más de un año se borran solos cada noche (programación `limpieza` en `vercel.json`).
- Desde el panel se pueden borrar las conversaciones del chat, una a una o todas.

## Mi LinkedIn

Pestaña del backoffice (https://josemessa.dev/admin/linkedin) para publicar en LinkedIn posts escritos con IA, siempre revisados antes.

- Cada día laborable a las 9:00 (programación `linkedin-diario`) se revisa si toca: la IA prepara un borrador nuevo cuando han pasado 15 días desde el anterior y hay menos de 3 pendientes. También se puede pedir uno al momento, con tema y tipo opcionales.
- Hay dos tipos y se van alternando: **Consejo** (algo práctico del oficio) y **Novedad o evento** (estilo blog, sobre una novedad o un evento importante del sector). Para las novedades la IA busca en internet (búsqueda `parallel_search` del AI Gateway, gratuita en modo rápido hasta el 31/01/2027) y el borrador muestra las fuentes para comprobarlas antes de publicar. Los dos tipos están escritos en primera persona, con la voz de Jose.
- En el panel se puede editar el texto, pedir otra imagen, descartarlo o publicarlo. Nada se publica sin pulsar «Sí, publicar ahora».
- Nunca se publica en fin de semana: lo que se aprueba en sábado o domingo queda programado para el lunes a las 9:00 y se puede cancelar desde el panel. Si ese día falla la publicación, el post vuelve a pendientes con el motivo.
- Texto: `openai/gpt-5-mini`; imagen: `recraft/recraft-v2`, pasada a JPEG. Los dos entran en el plan gratuito de Vercel AI Gateway (unos 3 céntimos por borrador). Para cambiar de modelo: variables `LINKEDIN_TEXT_MODEL` y `LINKEDIN_IMAGE_MODEL`.
- La IA solo sabe de Jose lo que ya cuenta la web (`server/writer.js`) y tiene prohibido inventarse experiencias, cifras o noticias. Nunca habla de buscar trabajo ni de dejar Zoddak.
- Código: `server/writer.js` (IA), `server/linkedin.js` (conexión y publicación), `server/admin-linkedin.js` (la página).

Para conectar LinkedIn hace falta una app en https://www.linkedin.com/developers/apps:

1. Crear la app (LinkedIn pide asociarla a una página de empresa).
2. En «Products», añadir **Sign In with LinkedIn using OpenID Connect** y **Share on LinkedIn**.
3. En «Auth», añadir la dirección de retorno `https://josemessa.dev/admin/linkedin/callback`.
4. Guardar el Client ID y el Client Secret en Vercel: `vercel env add LINKEDIN_CLIENT_ID production` y `vercel env add LINKEDIN_CLIENT_SECRET production --sensitive`, y volver a publicar.
5. En el panel, pulsar «Conectar con LinkedIn». El permiso dura 60 días; el panel avisa cuando quedan 10 y basta con volver a conectar.
