// Mi LinkedIn: la IA escribe el borrador del post (texto) y dibuja su imagen.
//
// Va por Vercel AI Gateway: en Vercel se autentica sola (OIDC); en local hace falta
// AI_GATEWAY_API_KEY o `vercel env pull`. Cada borrador cuesta unos 3 céntimos (casi todo, la imagen);
// los de actualidad buscan en la web antes de escribir.
// LINKEDIN_TEXT_MODEL y LINKEDIN_IMAGE_MODEL permiten cambiar de modelo.

import { getVercelOidcToken } from "@vercel/oidc";
import sharp from "sharp";

const GATEWAY = "https://ai-gateway.vercel.sh/v1";
// gpt-5-mini entra en el plan gratuito de AI Gateway; con crédito comprado se puede pasar a otro
// mejor (por ejemplo anthropic/claude-haiku-5.5) solo con la variable LINKEDIN_TEXT_MODEL.
export const TEXT_MODEL = process.env.LINKEDIN_TEXT_MODEL || "openai/gpt-5-mini";
// Recraft V2 también entra en el plan gratuito (unos 2 céntimos por imagen).
export const IMAGE_MODEL = process.env.LINKEDIN_IMAGE_MODEL || "recraft/recraft-v2";
export const MAX_CHARS = 3000; // límite de LinkedIn para el texto de un post

// Lo que la IA sabe de Jose, sacado de docs/perfil.md (lo que él mismo ha contado).
// A propósito NO incluye que escucha ofertas de trabajo: no debe aparecer en su LinkedIn.
const ABOUT = `- Jose Messa, full stack developer. De Málaga, vive en Mijas Costa. Portfolio: josemessa.dev.
- Desde 2024 (casi tres años) es full stack developer en Zoddak (zoddak.com), un SaaS para agencias inmobiliarias de la Costa del Sol y la Costa Blanca. Es su primer trabajo como developer y ha construido la plataforma prácticamente desde el principio: backend, frontend, integraciones y datos. Son dos desarrolladores y él organiza y supervisa el trabajo técnico; la dirección escucha su criterio técnico.
- Stack del día a día: PHP 8 con CodeIgniter 4, MongoDB, JavaScript (también jQuery), APIs REST. En proyectos propios y en su formación: React y Node.js. Usa Git, Linux, PHPUnit, Vite y Claude Code.
- Cosas reales que ha hecho en Zoddak (puede contarlas, sin dar más detalles ni cifras de las que aparecen aquí):
  - Migró la plataforma de CodeIgniter 3 a CodeIgniter 4 con una capa de compatibilidad, sin parar el servicio.
  - Un asistente con IA dentro de la aplicación (también en móvil, con entrada por voz): un orquestador con la API de OpenAI decide qué agente especializado atiende cada petición; hay 18 agentes (búsquedas, valoraciones, CRM, agenda, estadísticas...). Responde en el idioma del usuario.
  - Informes y valoraciones de inmuebles generados con IA, y un valorador que localiza la vivienda con la API del Catastro y busca inmuebles comparables para estimar el precio.
  - Un sistema de newsletters para las agencias: editor de arrastrar y soltar con GrapesJS, plantillas propias, envío con Postmark, CSS en línea para que se vea bien en Gmail y Outlook, envío masivo en segundo plano con una cola de trabajos, y estadísticas de aperturas y clics.
  - Un CRM con contactos, leads y agenda; un MLS para que las agencias compartan inmuebles; publicación en portales inmobiliarios con feeds y APIs; captura automática de leads leyendo los emails de los portales.
  - Pagos y suscripciones con Stripe; webs para agencias (idea suya) y un plugin de WordPress conectado a la API de Zoddak.
- Proyectos propios: EmbarcApp (React y Node.js, conecta navieras con alumnos recién titulados) y Azoopta (adopción de animales, ya no está en uso). También bots de Telegram a medida.
- Lo que más le gusta es el frontend: diseño de interfaces, estilos y experiencia de usuario.
- Fuera del código: le gusta el rock y el nu metal.`;

// Cómo escribe Jose: lo que hace que el post suene a él y no a una IA.
const VOICE = `- Primera persona, como Jose. Cercano y directo, como un desarrollador que le cuenta a compañeros lo que piensa. Tutea a quien lee.
- Frases cortas y naturales, sin postureo ni frases motivacionales. Seguro de lo que dice pero sin dar lecciones; si algo depende del caso, lo dice.
- Cuando encaje, conecta el tema con su día a día real (PHP, MongoDB, el SaaS en el que trabaja, alguna de las cosas reales de la lista). No en todos los posts, y sin repetir siempre el mismo ejemplo.
- Nada de frases hechas de IA ("en el vertiginoso mundo", "sumérgete", "desbloquear", "potenciar", "en conclusión", "no es solo X, es Y", "en la era de"), ni guiones largos (—), ni negritas, ni listas con emojis. Como mucho un emoji en todo el post.`;

const COMMON = `Escribes posts de LinkedIn en nombre de Jose, en español de España.

Sobre Jose (es todo lo que sabes de él):
${ABOUT}

Cómo escribe:
${VOICE}

Reglas que nunca se rompen:
- No inventes nada sobre Jose: ni anécdotas, ni clientes, ni proyectos, ni cifras, ni resultados, ni detalles que no estén en la lista de arriba. Si cuentas algo suyo, que sea de la lista y tal como está.
- Todo lo que no esté en la lista va como recomendación general, nunca como algo que Jose hace, usa o ha vivido. Prohibido para eso: "aplico", "yo uso", "en nuestro caso", "en mi equipo hacemos", "he aprendido a base de", "me pasó". Bien: "recomiendo", "me parece", "suele funcionar", "si yo empezara hoy".
- Escribe en párrafos, sin listas de viñetas.
- No hables de buscar trabajo, de cambiar de empresa ni de ofertas, y nunca hables mal de Zoddak ni de nadie.
- Entre 900 y 1600 caracteres. La primera línea engancha y se entiende sola. Párrafos cortos, de una a tres frases.
- Termina con una pregunta abierta a quien lee y, en la última línea, 3 hashtags como máximo.`;

const IMAGE_FIELDS = `"imagen": "descripción en inglés de una ilustración que acompañe al post: una metáfora visual concreta con objetos o formas, sin personas, sin texto, rótulos ni etiquetas, y sin indicar colores, fondo ni estilo", "alt": "descripción breve de la imagen en español, para lectores de pantalla"`;

// Dos tipos de post: consejo (opinión y buenas prácticas) y actualidad (novedad o evento, con búsqueda web).
export const KINDS = { consejo: "Consejo", actualidad: "Novedad o evento" };

const SYSTEMS = {
  consejo: `${COMMON}

Este post es de CONSEJO: un tema del mundo del desarrollo de software (buenas prácticas, arquitectura, bases de datos, rendimiento, seguridad, IA aplicada a programar, trabajo en equipo, producto, carrera profesional, herramientas...) con su opinión y consejos concretos. Útil para otros desarrolladores y comprensible para quien contrata.
- No cites noticias, lanzamientos, fechas, estudios ni estadísticas: en este tipo de post no tienes datos de actualidad.

Responde SOLO con un objeto JSON, sin nada antes ni después:
{"tema": "el tema en pocas palabras", "texto": "el post completo", ${IMAGE_FIELDS}}`,

  actualidad: `${COMMON}

Este post es de ACTUALIDAD, en tono de blog: una novedad reciente del sector del desarrollo de software (un lanzamiento, una versión nueva de un lenguaje o framework, un cambio en una herramienta o plataforma, algo relevante de IA para programar...) o un evento importante del sector que está por llegar (una conferencia, una feria, un lanzamiento anunciado).
- Usa la búsqueda web para encontrarla. Elige UNA noticia o evento, preferiblemente algo que le toque de cerca (PHP, JavaScript, React, Node.js, MongoDB, bases de datos, frontend, IA para desarrolladores, herramientas de desarrollo) o algo muy sonado del sector.
- Cuenta qué es, por qué importa y qué opina Jose; si encaja, cómo le afecta en su día a día. La opinión es suya; los datos, solo de los resultados de la búsqueda.
- Todo dato (nombres, versiones, fechas, lugares, cifras) tiene que salir de los resultados de la búsqueda. Si no estás seguro de un dato, no lo pongas. No inventes enlaces.
- No pongas enlaces dentro del texto del post.

Responde SOLO con un objeto JSON, sin nada antes ni después:
{"tema": "la noticia o el evento en pocas palabras", "texto": "el post completo", "fuentes": [{"titulo": "título de la página", "url": "dirección exacta de un resultado de la búsqueda que respalde los datos"}], ${IMAGE_FIELDS}}`,
};

// Estilo fijo para que todas las imágenes se parezcan entre sí y a la web (acento ámbar).
const IMAGE_STYLE = "Style: minimalist editorial flat vector-like illustration, not a photo, no people, geometric shapes, dark charcoal background (#141416), warm amber accent (#f2b84b) with soft off-white highlights, clean balanced composition, subtle grain. Absolutely no text, no letters, no numbers, no code characters, no logos, no watermarks, no realistic human faces.";

async function token() {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  try { return await getVercelOidcToken(); } catch { return null; }
}

// Llamada a AI Gateway con mensajes de error que se entienden en el panel.
async function gateway(path, body, timeoutMs) {
  const auth = await token();
  if (!auth) throw new Error("No hay acceso a la IA (falta el token de Vercel AI Gateway).");
  const res = await fetch(`${GATEWAY}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    console.error("ai gateway", path, res.status, detail);
    if (res.status === 402) throw new Error("AI Gateway no tiene crédito. Revisa la facturación de AI Gateway en Vercel.");
    if (res.status === 429) throw new Error("AI Gateway está limitando las peticiones. Prueba dentro de unos minutos.");
    throw new Error(`La IA ha fallado (${res.status}). Prueba otra vez.`);
  }
  return res.json();
}

const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());
const daysAgo = (n) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date(Date.now() - n * 86400000));

// Búsqueda web de AI Gateway (Parallel en modo rápido: gratis hasta el 31/01/2027, después medio céntimo).
const SEARCH_TOOL = () => ({
  type: "vercel:parallel_search",
  config: { mode: "fast", max_results: 10, source_policy: { after_date: daysAgo(45) } },
});

// Escribe un post. kind: "consejo" | "actualidad". topic: tema pedido (opcional).
// recent: temas de los últimos posts, para no repetirlos.
export async function writePost({ kind = "consejo", topic = "", recent = [] } = {}) {
  if (!SYSTEMS[kind]) kind = "consejo";
  const ask = [
    `Hoy es ${today()}.`,
    topic ? `Tema pedido: ${topic}` : "Elige tú el tema.",
    recent.length ? `No repitas estos temas recientes: ${recent.join("; ")}.` : "",
    kind === "actualidad" ? "Busca en la web antes de escribir. Si es un evento, que sea futuro respecto a hoy." : "",
  ].filter(Boolean).join("\n");

  const data = await gateway("/chat/completions", {
    model: TEXT_MODEL,
    max_tokens: kind === "actualidad" ? 10000 : 6000, // incluye lo que el modelo "piensa" y lo que lee
    messages: [{ role: "system", content: SYSTEMS[kind] }, { role: "user", content: ask }],
    ...(kind === "actualidad" ? { tools: [SEARCH_TOOL()], tool_choice: "required" } : {}),
  }, 150_000);

  const raw = String(data.choices?.[0]?.message?.content || "");
  let out;
  try { out = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); }
  catch { throw new Error("La IA no ha devuelto el post en el formato esperado. Prueba otra vez."); }

  const text = clean(out.texto, MAX_CHARS).replace(/\s*\u2014\s*/g, ", ");
  if (text.length < 200) throw new Error("La IA ha devuelto un post demasiado corto. Prueba otra vez.");
  const sources = (Array.isArray(out.fuentes) ? out.fuentes : [])
    .map((f) => ({ title: clean(f?.titulo, 200), url: clean(f?.url, 500) }))
    .filter((f) => /^https?:\/\//.test(f.url))
    .slice(0, 5);
  if (kind === "actualidad" && !sources.length) throw new Error("La IA no ha encontrado fuentes para la noticia. Prueba otra vez.");
  return {
    kind,
    topic: clean(out.tema, 200) || clean(topic, 200),
    text,
    sources,
    imagePrompt: clean(out.imagen, 1000),
    alt: clean(out.alt, 300),
    model: data.model || TEXT_MODEL,
  };
}

// Opciones de estilo de cada proveedor de imágenes.
const PROVIDER_OPTIONS = {
  bfl: { blackForestLabs: { outputFormat: "jpeg" } },
  recraft: { recraft: { style: "digital_illustration" } },
};

// Dibuja la imagen del post y la deja en JPEG de 1024 px (LinkedIn no acepta WebP). Devuelve { b64, type }.
export async function drawImage(prompt) {
  const data = await gateway("/images/generations", {
    model: IMAGE_MODEL,
    prompt: `${prompt || "An abstract illustration about software development"}\n\n${IMAGE_STYLE}`,
    n: 1,
    size: "1024x1024",
    response_format: "b64_json",
    ...(PROVIDER_OPTIONS[IMAGE_MODEL.split("/")[0]] ? { providerOptions: PROVIDER_OPTIONS[IMAGE_MODEL.split("/")[0]] } : {}),
  }, 120_000);
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error("La IA no ha devuelto ninguna imagen. Prueba otra vez.");
  const jpeg = await sharp(Buffer.from(b64, "base64"))
    .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return { b64: jpeg.toString("base64"), type: "image/jpeg" };
}
