# Pendiente

Notas para retomar el trabajo. Última actualización: 16/12/2026.

## Chatbot ("Pregúntame")

**Ya hecho** (en `main` y publicado):

- Botón flotante abajo a la izquierda que abre la ventana de chat (`src/chat/`).
- Respuestas sin IA en `src/chat/faq.js`, en primera persona y solo con la información de la web.
- Backoffice de visitas y del chat en Vercel: `api/` y `server/`, panel en https://josemessa.dev/admin. Detalles en `README.md`.

**Falta:**

1. ~~Responder las preguntas de recruiter~~: hecho el 15/12/2026. Las respuestas están en `docs/perfil.md` y en `src/chat/faq.js`.
2. ~~Decidir si se guardan las preguntas~~: hecho el 15/12/2026. Hay un backoffice con visitas y conversaciones (el 16/12/2026 pasó de Cloudflare a Vercel con Neon Postgres).
3. ~~Activar el backoffice~~: el 16/12/2026 se publicó en Vercel junto a la web, en josemessa.dev. El chat contesta siempre con las respuestas preparadas, sin IA.
4. **Revisar de vez en cuando** la lista «Preguntas sin respuesta preparada» del backoffice y añadir respuestas a `src/chat/faq.js`.

## Calendario de temas

- **Decidir** si se añaden más aniversarios (la semana del 14 al 19 de diciembre ya tiene el transistor) para cubrir las semanas que ahora solo muestran la estación: Wikipedia, Macintosh, Python, la primera llamada por móvil, Gagarin, Deep Blue, Tetris, Android, GNU, el gusano Morris, el Intel 4004 y Windows 1.0.
