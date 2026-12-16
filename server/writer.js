// Mi LinkedIn: la IA escribe el borrador del post (texto) y dibuja su imagen.
//
// Va por Vercel AI Gateway: en Vercel se autentica sola (OIDC); en local hace falta
// AI_GATEWAY_API_KEY o `vercel env pull`. Cada borrador cuesta unos 3 céntimos (casi todo, la imagen).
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

// Solo lo que ya cuenta la web: la IA no debe atribuirle nada más.
const ABOUT = `Jose Messa, full stack developer de Málaga (vive en Mijas Costa). Lleva casi tres años construyendo Zoddak, un SaaS inmobiliario, con PHP, CodeIgniter, MongoDB, JavaScript e IA. Portfolio: josemessa.dev.`;

const SYSTEM = `Escribes posts de LinkedIn en nombre de Jose, en español de España.

Sobre Jose (es todo lo que sabes de él): ${ABOUT}

Cada post trata un tema del mundo del desarrollo de software: buenas prácticas, arquitectura, bases de datos, rendimiento, seguridad, IA aplicada a programar, trabajo en equipo, producto, carrera profesional, herramientas... Útil para otros desarrolladores y comprensible para quien contrata.

Reglas:
- Primera persona, como Jose, con opinión propia y consejos concretos.
- No inventes nada sobre Jose: ni anécdotas, ni clientes, ni proyectos, ni cifras, ni cargos. Puedes decir que trabaja en un SaaS con PHP y MongoDB, nada más concreto.
- No digas que Jose ha usado, probado o aplicado algo concreto ni cuentes resultados suyos ("me ha permitido", "en Zoddak hicimos", "me ha pasado"). Escríbelo como opinión o recomendación: "recomiendo", "me parece", "suele funcionar".
- No cites noticias, lanzamientos, fechas, estudios ni estadísticas: no conoces la actualidad y no se pueden comprobar.
- Entre 900 y 1600 caracteres. La primera línea engancha y se entiende sola. Párrafos cortos, de una a tres frases.
- Tono cercano y profesional, frases naturales. Nada de frases hechas de IA ("en el vertiginoso mundo", "sumérgete", "desbloquear", "potenciar", "en conclusión", "no es solo X, es Y"), ni guiones largos (—), ni negritas, ni listas con emojis. Como mucho un emoji en todo el post.
- Termina con una pregunta abierta a quien lee y, en la última línea, 3 hashtags como máximo.

Responde SOLO con un objeto JSON, sin nada antes ni después:
{"tema": "el tema en pocas palabras", "texto": "el post completo", "imagen": "descripción en inglés de una ilustración que acompañe al post: una metáfora visual concreta con objetos o formas, sin personas, sin texto, rótulos ni etiquetas, y sin indicar colores, fondo ni estilo", "alt": "descripción breve de la imagen en español, para lectores de pantalla"}`;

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

// Escribe un post. topic: tema pedido (opcional). recent: temas de los últimos posts, para no repetirlos.
export async function writePost({ topic = "", recent = [] } = {}) {
  const ask = [
    topic ? `Tema pedido: ${topic}` : "Elige tú el tema.",
    recent.length ? `No repitas estos temas recientes: ${recent.join("; ")}.` : "",
  ].filter(Boolean).join("\n");

  const data = await gateway("/chat/completions", {
    model: TEXT_MODEL,
    max_tokens: 6000, // incluye lo que el modelo "piensa" antes de escribir
    messages: [{ role: "system", content: SYSTEM }, { role: "user", content: ask }],
  }, 90_000);

  const raw = String(data.choices?.[0]?.message?.content || "");
  let out;
  try { out = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); }
  catch { throw new Error("La IA no ha devuelto el post en el formato esperado. Prueba otra vez."); }

  const text = clean(out.texto, MAX_CHARS).replace(/—/g, ",");
  if (text.length < 200) throw new Error("La IA ha devuelto un post demasiado corto. Prueba otra vez.");
  return {
    topic: clean(out.tema, 200) || clean(topic, 200),
    text,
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
