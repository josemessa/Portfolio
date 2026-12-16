// La IA elige cuál de las respuestas preparadas (src/chat/faq.js) encaja con la pregunta
// (las palabras clave quedan de respaldo). La IA nunca redacta texto:
// devuelve el id de una respuesta o "ninguna", y el chat muestra la respuesta escrita por Jose.
//
// Va por Vercel AI Gateway: en Vercel se autentica sola (OIDC); en local hace falta
// AI_GATEWAY_API_KEY o `vercel env pull`. AI_GATEWAY_MODEL permite cambiar de modelo.

import { getVercelOidcToken } from "@vercel/oidc";
import { FAQ } from "../src/chat/faq.js";
import { ipOf, json, limiter, text } from "./http.js";

const MODEL = process.env.AI_GATEWAY_MODEL || "google/gemini-2.5-flash-lite";
const limited = limiter(40, 10 * 60 * 1000); // consultas a la IA por IP cada 10 minutos

// Insultos, amenazas y bromas los resuelven las palabras clave en el navegador (src/chat/api.js).
const SKIP = new Set(["provocacion", "amenaza", "madre", "broma"]);
const first = (a) => (Array.isArray(a) ? a[0] : a);
const IDS = new Set(FAQ.filter((f) => !SKIP.has(f.id)).map((f) => f.id));

// Cuándo usar los temas cuyo texto no lo deja claro por sí solo.
const HINTS = {
  otratecnologia: "[si sabe o ha usado una tecnología concreta que no tiene tema propio: Angular, Docker, Python, AWS...]",
  saludo: "[solo un saludo, sin pregunta]",
  gracias: "[agradecimiento o despedida, sin pregunta]",
  fueradetema: "[preguntas que no tienen nada que ver con Jose ni con su trabajo]",
  personal: "[vida privada: familia, pareja, edad, salud, religión, política...]",
};

// Cada tema con el principio de su respuesta, para que la IA sepa qué cubre.
const TOPICS = FAQ.filter((f) => IDS.has(f.id))
  .map((f) => `${f.id}: ${HINTS[f.id] ? `${HINTS[f.id]} ` : ""}${first(f.es).slice(0, 220)}`)
  .join("\n");

const SYSTEM = `Eres el clasificador del chat del portfolio de Jose, un desarrollador. Un visitante (a menudo un reclutador) hace una pregunta. Elige el tema cuya respuesta contesta mejor a esa pregunta.

Temas (id: principio de la respuesta):
${TOPICS}

Si el mensaje trae un saludo o una presentación además de una pregunta, elige por la pregunta. Fíjate en el sentido de la pregunta, no en palabras sueltas.

Responde SOLO con el id del tema, sin nada más. Si ninguna respuesta contesta de verdad a la pregunta, responde: ninguna`;

async function token() {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  try { return await getVercelOidcToken(); } catch { return null; }
}

async function body(request) {
  try { return JSON.parse(await request.text()); } catch { return null; }
}

// POST /api/pick: { q, prev? } → { id } (id de faq.js o null).
export async function handlePick(request) {
  if (limited(ipOf(request))) return json({ id: null, error: "rate" }, 429);
  const b = await body(request);
  const q = text(b?.q, 500);
  if (!q) return json({ error: "bad request" }, 400);
  const prev = text(b?.prev, 300);

  const auth = await token();
  if (!auth) return json({ id: null, error: "no ai" });

  const user = prev ? `Pregunta anterior del visitante: ${prev}\nPregunta: ${q}` : `Pregunta: ${q}`;
  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      max_tokens: 12,
      messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) {
    console.error("ai gateway", res.status, (await res.text()).slice(0, 300));
    return json({ id: null, error: "ai" });
  }
  const data = await res.json();
  const answer = String(data.choices?.[0]?.message?.content || "").trim().toLowerCase().replace(/[^a-z]/g, "");
  return json({ id: IDS.has(answer) ? answer : null });
}
