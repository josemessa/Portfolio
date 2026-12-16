# Pendiente

Notas para retomar el trabajo. Última actualización: 16/12/2026.

## Chatbot ("Pregúntame")

**Ya hecho** (en `main` y publicado):

- Botón flotante abajo a la izquierda que abre la ventana de chat (`src/chat/`).
- Respuestas sin IA en `src/chat/faq.js`, en primera persona y solo con la información de la web.
- Worker de Cloudflare preparado en `chat-worker/` como backoffice de visitas y del chat. Los pasos para ponerlo en marcha están en `chat-worker/README.md`.

**Falta:**

1. ~~Responder las preguntas de recruiter~~: hecho el 15/12/2026. Las respuestas están en `chat-worker/perfil.md` y en `src/chat/faq.js`.
2. ~~Decidir si se guardan las preguntas~~: hecho el 15/12/2026. Hay un backoffice con visitas y conversaciones (Cloudflare D1, panel en `/admin` del Worker).
3. **Activar el Worker del backoffice** siguiendo los 7 pasos de `chat-worker/README.md`: cuenta de Cloudflare, base de datos D1, contraseña y `wrangler deploy`. No hace falta clave de IA: el 16/12/2026 se decidió que el chat conteste siempre con las respuestas preparadas.
4. **Volver a publicar la web** con `npm run deploy` después de poner `VITE_CHAT_API` en `.env.production.local`.
5. **Revisar de vez en cuando** la lista «Preguntas sin respuesta preparada» del backoffice y añadir respuestas a `src/chat/faq.js`.

## Calendario de temas

- **Decidir** si se añaden más aniversarios (la semana del 14 al 19 de diciembre ya tiene el transistor) para cubrir las semanas que ahora solo muestran la estación: Wikipedia, Macintosh, Python, la primera llamada por móvil, Gagarin, Deep Blue, Tetris, Android, GNU, el gusano Morris, el Intel 4004 y Windows 1.0.
