# Worker del portfolio: backoffice de visitas y del chat

Este Worker de Cloudflare es el **backoffice** de la web: guarda las visitas y las conversaciones del chat en una base de datos (D1) y te las enseña en un panel privado con contraseña, `https://portfolio-chat.TU-USUARIO.workers.dev/admin`.

El chat **no usa IA**: contesta siempre con las respuestas preparadas de `src/chat/faq.js`, para que todo lo que diga sea tuyo. Las preguntas que no sabe contestar aparecen en el backoffice, y así sabes qué respuestas añadir.

Todo es gratuito: la cuenta de Cloudflare, el Worker y la base de datos. La contraseña se guarda en Cloudflare y nunca llega al navegador.

Mientras el Worker no esté conectado, la web funciona igual: el chat responde, pero no se guardan estadísticas.

## Puesta en marcha (una sola vez)

Necesitas unos 15 minutos. Todos los comandos se ejecutan desde la carpeta `chat-worker`.

### 1. Crea la cuenta de Cloudflare

1. Entra en https://dash.cloudflare.com/sign-up, escribe tu email y una contraseña y pulsa **Sign up**. No pide tarjeta.
2. Confirma el email con el enlace que te llega.
3. Ya dentro, si te pregunta qué quieres hacer o te ofrece añadir un dominio, sáltalo: para esto no hace falta ningún dominio.

### 2. Conecta tu ordenador con Cloudflare

```bash
cd chat-worker
npx wrangler@latest login
```

Se abre el navegador: pulsa **Allow**. Usa siempre `npx wrangler@latest` para tener la versión al día.

### 3. Crea la base de datos del backoffice

```bash
npx wrangler@latest d1 create portfolio-data
```

Te devuelve un bloque con una línea `database_id = "…"`. Copia ese valor y pégalo en `wrangler.toml`, en lugar de `PEGA-AQUI-EL-DATABASE-ID`. Después crea las tablas:

```bash
npx wrangler@latest d1 migrations apply portfolio-data --remote
```

### 4. Guarda la contraseña del backoffice

```bash
npx wrangler@latest secret put ADMIN_PASSWORD   # inventa una contraseña larga y pégala
```

La primera vez, si te pregunta si quieres crear el Worker, responde que sí.

### 5. Publica el Worker

```bash
npx wrangler@latest deploy
```

Al terminar te muestra una dirección como `https://portfolio-chat.TU-USUARIO.workers.dev`. Apúntala.

### 6. Conecta la web

En la raíz del proyecto (no en `chat-worker`), crea el fichero `.env.production.local` con esta línea, usando tu dirección del paso 5:

```
VITE_CHAT_API=https://portfolio-chat.TU-USUARIO.workers.dev
```

Y publica la web como siempre: `npm run deploy`.

### 7. Comprueba que todo funciona

1. Abre el backoffice: `https://portfolio-chat.TU-USUARIO.workers.dev/admin`. El navegador te pide usuario y contraseña: el usuario da igual y la contraseña es la del paso 4.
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
- **Preguntas sin respuesta preparada:** lo que preguntan y el chat no sabe contestar («Esa no la tengo preparada»). Es la lista para decidir qué respuestas añadir a `src/chat/faq.js`.
- **Conversaciones del chat** completas.

Con **Descargar JSON** te bajas todo lo del periodo en un fichero.

### Privacidad

- Sin cookies y sin guardar IPs: cada visita lleva un identificador aleatorio que solo existe mientras la página está abierta. Por eso no hace falta banner de cookies.
- El chat avisa de que las conversaciones se guardan de forma anónima.
- No se cuentan robots ni pruebas automáticas.
- Los datos de más de un año se borran solos cada noche.

## Añadir respuestas al chat

Las respuestas están en `src/chat/faq.js`: cada una tiene palabras clave (`keys`) y el texto en español e inglés. Después de cambiarlas, publica la web con `npm run deploy` (el Worker no hace falta tocarlo).

## IA (desactivada)

El Worker conserva el código para responder con una IA gratuita (Gemini o Groq) usando `perfil.md` y unas reglas de tono, en `src/chat.js`, pero la web no lo usa. Para activarlo haría falta guardar la clave (`npx wrangler@latest secret put GEMINI_API_KEY`) y volver a conectar la llamada en `src/chat/api.js`.

## Protecciones

- **Origen:** el chat y las estadísticas solo aceptan peticiones desde `josemessa.github.io` y `localhost:5173` (variable `ALLOWED_ORIGINS`).
- **Backoffice:** contraseña obligatoria; tras 10 intentos fallidos se bloquea 15 minutos. La página no lleva JavaScript, no se puede incrustar en otras webs y los buscadores no la indexan.
- **Límites:** se guardan como mucho 1.000 caracteres por pregunta y 2.000 por respuesta, y hay un tope de envíos seguidos por persona.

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
