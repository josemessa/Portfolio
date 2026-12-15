# Worker del portfolio: chat con IA y backoffice

Este Worker de Cloudflare hace dos cosas para la web:

- **Chat con IA.** La web le manda la pregunta, el Worker le añade `perfil.md` y las reglas, y se la pasa a una IA gratuita (Gemini). Si la IA falla o se acaba la cuota, la web contesta sola con las respuestas preparadas de `src/chat/faq.js`.
- **Backoffice.** Guarda las visitas de la web y las conversaciones del chat en una base de datos (D1) y te las enseña en un panel privado con contraseña: `https://portfolio-chat.TU-USUARIO.workers.dev/admin`.

Todo es gratuito: la cuenta de Cloudflare, el Worker, la base de datos y la IA. Las claves y la contraseña se guardan en Cloudflare y nunca llegan al navegador.

Mientras el Worker no esté conectado, la web funciona igual que ahora: chat con respuestas preparadas y sin estadísticas.

## Puesta en marcha (una sola vez)

Necesitas unos 15 minutos. Todos los comandos se ejecutan desde la carpeta `chat-worker`.

### 1. Crea la cuenta de Cloudflare

1. Entra en https://dash.cloudflare.com/sign-up, escribe tu email y una contraseña y pulsa **Sign up**. No pide tarjeta.
2. Confirma el email con el enlace que te llega.
3. Ya dentro, si te pregunta qué quieres hacer o te ofrece añadir un dominio, sáltalo: para esto no hace falta ningún dominio.

### 2. Pide la clave de la IA (Gemini)

Entra en https://aistudio.google.com con tu cuenta de Google y pulsa **Get API key** y luego **Create API key**. Copia la clave. El nivel gratuito no pide tarjeta.

En la misma web, mira qué modelo "Flash" está en el nivel gratuito. Si no es `gemini-2.5-flash`, cambia `GEMINI_MODEL` en `wrangler.toml`.

### 3. Conecta tu ordenador con Cloudflare

```bash
cd chat-worker
npx wrangler@latest login
```

Se abre el navegador: pulsa **Allow**. Usa siempre `npx wrangler@latest` para tener la versión al día.

### 4. Crea la base de datos del backoffice

```bash
npx wrangler@latest d1 create portfolio-data
```

Te devuelve un bloque con una línea `database_id = "…"`. Copia ese valor y pégalo en `wrangler.toml`, en lugar de `PEGA-AQUI-EL-DATABASE-ID`. Después crea las tablas:

```bash
npx wrangler@latest d1 migrations apply portfolio-data --remote
```

### 5. Guarda la contraseña del backoffice y la clave de la IA

```bash
npx wrangler@latest secret put ADMIN_PASSWORD   # inventa una contraseña larga y pégala
npx wrangler@latest secret put GEMINI_API_KEY   # pega la clave del paso 2
```

La primera vez, si te pregunta si quieres crear el Worker, responde que sí.

### 6. Publica el Worker

```bash
npx wrangler@latest deploy
```

Al terminar te muestra una dirección como `https://portfolio-chat.TU-USUARIO.workers.dev`. Apúntala.

### 7. Conecta la web

En la raíz del proyecto (no en `chat-worker`), crea el fichero `.env.production.local` con esta línea, usando tu dirección del paso 6:

```
VITE_CHAT_API=https://portfolio-chat.TU-USUARIO.workers.dev
```

Y publica la web como siempre: `npm run deploy`.

### 8. Comprueba que todo funciona

1. Abre el backoffice: `https://portfolio-chat.TU-USUARIO.workers.dev/admin`. El navegador te pide usuario y contraseña: el usuario da igual y la contraseña es la del paso 5.
2. **Para que no cuenten tus propias visitas**, abre una vez la web en cada navegador que uses (ordenador y móvil) con `?notrack=1` al final: `https://josemessa.github.io/Portfolio/?notrack=1`. Ese navegador queda excluido. Con `?notrack=0` vuelve a contar.
3. Desde otro navegador (o en modo incógnito), abre la web, baja un poco y haz una pregunta al chat. Recarga el backoffice: tienen que aparecer la visita y la conversación.

## El backoffice

En `/admin` verás, para los últimos 7, 30 o 90 días o el último año:

- Visitas, tiempo medio, cuántas visitas usan el chat, conversaciones y preguntas.
- Visitas por día.
- **De dónde llegan:** LinkedIn, Google, directo… Si compartes un enlace con `?ref=algo` (por ejemplo `?ref=cv` en tu currículum o `?ref=infojobs`), aparece con ese nombre y sabrás qué funciona.
- **Hasta dónde bajan:** qué porcentaje de visitas llega a cada sección.
- **Qué pulsan:** Escríbeme, Copiar email, LinkedIn, WhatsApp, Telegram, Ver experiencia, el ejemplo de webs, abrir el chat…
- Países, dispositivo e idioma.
- **Conversaciones del chat** completas, indicando si respondió la IA o una respuesta preparada.

Con **Descargar JSON** te bajas todo lo del periodo en un fichero.

### Privacidad

- Sin cookies y sin guardar IPs: cada visita lleva un identificador aleatorio que solo existe mientras la página está abierta. Por eso no hace falta banner de cookies.
- El chat avisa de que las conversaciones se guardan de forma anónima.
- No se cuentan robots ni pruebas automáticas.
- Los datos de más de un año se borran solos cada noche.

## Cambiar lo que sabe la IA

Edita `perfil.md` y vuelve a publicar con `npx wrangler@latest deploy`. Escríbelo como si te describieras tú. Lo que no esté en ese fichero, la IA no lo sabe y lo deriva a tu email.

Si cambias algo importante, actualiza también `src/chat/faq.js`: son las respuestas que se usan cuando la IA no está disponible.

## Usar Groq en lugar de Gemini

Groq también tiene un nivel gratuito, con modelos Llama:

```bash
npx wrangler@latest secret put GROQ_API_KEY   # clave de https://console.groq.com
```

Después pon `PROVIDER = "groq"` en `wrangler.toml` y ejecuta `npx wrangler@latest deploy`.

## Protecciones

- **Origen:** el chat y las estadísticas solo aceptan peticiones desde `josemessa.github.io` y `localhost:5173` (variable `ALLOWED_ORIGINS`).
- **Backoffice:** contraseña obligatoria; tras 10 intentos fallidos se bloquea 15 minutos. La página no lleva JavaScript, no se puede incrustar en otras webs y los buscadores no la indexan.
- **Límites:** 20 preguntas a la IA cada 10 minutos por persona (aproximado), 600 caracteres por mensaje y los 10 últimos mensajes de la conversación.
- **Reglas de la IA:** solo habla de tu perfil y no se inventa nada, nunca da cifras de salario, dice que es una IA si se lo preguntan, no acepta que le cambien el papel y responde con humor a insultos o bromas.

## Ver errores

```bash
npx wrangler@latest tail   # muestra en directo los registros del Worker
```

## Probar en local (opcional)

```bash
npx wrangler@latest d1 migrations apply portfolio-data --local
npx wrangler@latest dev --var ADMIN_PASSWORD:prueba
```

Y en la raíz, `.env.development.local` con `VITE_CHAT_API=http://localhost:8787` antes de `npm run dev`. El backoffice local queda en http://localhost:8787/admin.
