# Pendiente

Notas para retomar el trabajo. Última actualización: 14/12/2026.

## Chatbot ("Pregúntame")

**Ya hecho** (en `main`, todavía sin publicar en la web):

- Botón flotante abajo a la izquierda que abre la ventana de chat (`src/chat/`).
- Respuestas sin IA en `src/chat/faq.js`, en primera persona y solo con la información de la web.
- Worker de Cloudflare preparado en `chat-worker/` para usar una IA gratuita (Gemini o Groq). Los pasos para ponerlo en marcha están en `chat-worker/README.md`.

**Falta:**

1. **Responder las preguntas de recruiter** para completar `chat-worker/perfil.md` y `src/chat/faq.js`:
   1. Estudios: títulos, centros y años, y si tienes certificaciones.
   2. Idiomas y su nivel, sobre todo el inglés.
   3. Si prefieres remoto, híbrido o presencial, y si te mudarías.
   4. Disponibilidad: si estás buscando trabajo y cuánto preaviso tendrías que dar.
   5. Salario: ¿se da un rango o siempre se remite al email?
   6. Cuántos años llevas con cada tecnología.
   7. Qué tipo de puesto buscas y en qué sector.
   8. Cuál es el proyecto del que estás más orgulloso y por qué.
   9. Cómo trabajas en equipo: metodología, tamaño de los equipos y si has dirigido a alguien.
   10. Qué te motiva a cambiar de trabajo.
   11. Experiencia anterior a Zoddak.
   12. Puntos fuertes y en qué estás mejorando.
   13. Qué estás aprendiendo ahora.
   14. Si tienes permiso de conducir o coche.
   15. Si podrías trabajar en otra zona horaria o viajar.
   16. Si alguien puede dar referencias tuyas.
2. **Activar la IA:**
   1. Pedir la clave de Gemini en AI Studio.
   2. Comprobar allí qué modelo Flash es gratuito y, si hace falta, cambiar `GEMINI_MODEL` en `chat-worker/wrangler.toml`.
   3. Ejecutar `wrangler deploy`.
   4. Poner la dirección del Worker en `VITE_CHAT_API`, dentro de `.env.production.local`.
3. **Decidir** si se guardan las preguntas que hacen los recruiters (solo el texto, sin datos personales).
4. **Volver a publicar la web** con `npm run deploy` cuando la IA esté activa. La versión publicada ya tiene el chat, pero solo con las respuestas escritas a mano.

## Calendario de temas

- **Decidir** si se añaden más aniversarios (la semana del 14 al 19 de diciembre ya tiene el transistor) para cubrir las semanas que ahora solo muestran la estación: Wikipedia, Macintosh, Python, la primera llamada por móvil, Gagarin, Deep Blue, Tetris, Android, GNU, el gusano Morris, el Intel 4004 y Windows 1.0.
