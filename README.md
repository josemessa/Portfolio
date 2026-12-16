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
