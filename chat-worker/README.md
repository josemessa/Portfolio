# Chat con IA del portfolio

El chat del portfolio funciona en dos modos:

- **Sin IA (el modo actual).** Responde con las preguntas y respuestas de `src/chat/faq.js`. No necesita nada más.
- **Con IA.** La web manda la pregunta a este Worker de Cloudflare. El Worker le añade `perfil.md` y las reglas, y se la pasa a una IA gratuita. Si la IA falla o se acaba la cuota gratuita, la web vuelve sola al modo sin IA.

Tanto el Worker como la IA son gratuitos. La clave de la IA se guarda en Cloudflare y nunca llega al navegador.

## Puesta en marcha (una sola vez)

1. **Pide la clave de Gemini.** Entra en https://aistudio.google.com con tu cuenta de Google y pulsa "Get API key" y luego "Create API key". El nivel gratuito no pide tarjeta.
   - En la misma web, mira qué modelo "Flash" está en el nivel gratuito. Si no es `gemini-2.5-flash`, cambia `GEMINI_MODEL` en `wrangler.toml`.
2. **Crea una cuenta gratuita en Cloudflare:** https://dash.cloudflare.com/sign-up.
3. **Publica el Worker.** Desde esta carpeta:
   ```bash
   cd chat-worker
   npx wrangler login                      # abre el navegador para autorizar
   npx wrangler secret put GEMINI_API_KEY  # pega la clave del paso 1
   npx wrangler deploy
   ```
   Al terminar, `wrangler deploy` te muestra una dirección como `https://portfolio-chat.TU-USUARIO.workers.dev`.
4. **Conecta la web.** En la raíz del proyecto, crea el fichero `.env.production.local` con:
   ```
   VITE_CHAT_API=https://portfolio-chat.TU-USUARIO.workers.dev
   ```
   Después publica la web como siempre (`npm run deploy`). Si quieres probar la IA también en local, pon la misma línea en `.env.development.local` y reinicia `npm run dev`.

## Cambiar lo que sabe la IA

Edita `perfil.md` y vuelve a publicar con `npx wrangler deploy`. Escríbelo como si te describieras tú. Lo que no esté en ese fichero, la IA no lo sabe y lo deriva a tu email.

Si cambias algo importante, actualiza también `src/chat/faq.js`. Son las respuestas que se usan cuando la IA no está disponible.

## Usar Groq en lugar de Gemini

Groq también tiene un nivel gratuito, con modelos Llama. Para cambiar:

```bash
npx wrangler secret put GROQ_API_KEY   # clave de https://console.groq.com
```

Después pon `PROVIDER = "groq"` en `wrangler.toml` y ejecuta `npx wrangler deploy`.

## Protecciones

- **Origen:** solo acepta peticiones desde `josemessa.github.io` y desde `localhost:5173` (variable `ALLOWED_ORIGINS`).
- **Límites:** como mucho 20 preguntas cada 10 minutos por persona (aproximado), 600 caracteres por mensaje y los 10 últimos mensajes de la conversación.
- **Reglas de la IA:**
  - Solo habla de tu perfil y no se inventa nada.
  - Nunca da cifras de salario.
  - Dice que es una IA si se lo preguntan.
  - No acepta que le cambien el papel.

## Ver errores

```bash
npx wrangler tail   # muestra en directo los registros del Worker
```
