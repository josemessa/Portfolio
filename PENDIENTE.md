# Pendiente

Notas para retomar el trabajo. Última actualización: 14/12/2026.

## Chatbot ("Pregúntame")

**Ya hecho** (en `main`, todavía sin publicar en la web):

- Botón flotante abajo a la izquierda que abre la ventana de chat (`src/chat/`).
- Respuestas sin IA en `src/chat/faq.js`, en primera persona y solo con la información de la web.
- Worker de Cloudflare preparado en `chat-worker/` para usar una IA gratuita (Gemini o Groq). Los pasos para ponerlo en marcha están en `chat-worker/README.md`.

**Falta:**

1. ~~Responder las preguntas de recruiter~~: hecho el 15/12/2026. Las respuestas están en `chat-worker/perfil.md` y en `src/chat/faq.js`.
2. **Activar la IA:**
   1. Pedir la clave de Gemini en AI Studio.
   2. Comprobar allí qué modelo Flash es gratuito y, si hace falta, cambiar `GEMINI_MODEL` en `chat-worker/wrangler.toml`.
   3. Ejecutar `wrangler deploy`.
   4. Poner la dirección del Worker en `VITE_CHAT_API`, dentro de `.env.production.local`.
3. **Decidir** si se guardan las preguntas que hacen los recruiters (solo el texto, sin datos personales).
4. **Volver a publicar la web** con `npm run deploy` cuando la IA esté activa. La versión publicada ya tiene el chat, pero solo con las respuestas escritas a mano.

## Calendario de temas

- **Decidir** si se añaden más aniversarios (la semana del 14 al 19 de diciembre ya tiene el transistor) para cubrir las semanas que ahora solo muestran la estación: Wikipedia, Macintosh, Python, la primera llamada por móvil, Gagarin, Deep Blue, Tetris, Android, GNU, el gusano Morris, el Intel 4004 y Windows 1.0.
