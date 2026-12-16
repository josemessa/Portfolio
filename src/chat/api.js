// Cómo responde el chat: siempre con las respuestas preparadas de faq.js, para que todo lo que
// diga sea de Jose. Una IA elige cuál de esas respuestas encaja (/api/pick), sin redactar nada;
// las palabras clave solo deciden en las salidas de tono y cuando la IA no está disponible. Publicada en Vercel,
// cada pregunta y su respuesta se guardan para el backoffice (salvo con ?notrack=1).

import { API, sendToApi, tracking, visitId } from "../track.js";
import { answerById, FALLBACK, guessLang, localMatch } from "./faq.js";

// Insultos, amenazas y bromas: las palabras clave los detectan bien y no hace falta la IA.
const LOCAL_ONLY = new Set(["provocacion", "amenaza", "madre", "broma"]);

// Las conversaciones solo se guardan si hay API y no se ha desactivado el registro.
export const saving = tracking;

// Identificador de la conversación: se guarda con ella en la sesión y cambia al empezar otra.
const CHAT_KEY = "chat-id";
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
function chatId() {
  try {
    let id = sessionStorage.getItem(CHAT_KEY);
    if (!id) { id = newId(); sessionStorage.setItem(CHAT_KEY, id); }
    return id;
  } catch {
    return (chatId.memory ??= newId());
  }
}
export function newChat() {
  try { sessionStorage.removeItem(CHAT_KEY); } catch { /* sin almacenamiento */ }
  chatId.memory = undefined;
}

// Guarda una pregunta y su respuesta para el backoffice.
export function logTurn(question, reply) {
  sendToApi("/log", { chat: chatId(), visit: visitId, lang: reply.lang, q: question, a: reply.text, source: reply.source });
}

// messages: [{ role: "user" | "assistant", text }]. Devuelve { text, source, lang }.
// source: "ai" si la eligió la IA, "local" si la encontraron las palabras clave y "fallback"
// si no hay respuesta preparada (el backoffice las lista para añadir más).
export async function ask(messages, lang) {
  const question = messages[messages.length - 1].text;
  // Responder en el idioma de la pregunta. Si es ambigua ("a otro pais??"), seguir en el
  // idioma de los mensajes anteriores del usuario y, si tampoco lo dicen, en el de la web.
  for (const m of messages) if (m.role === "user") lang = guessLang(m.text, lang);
  const local = localMatch(question);
  const fallback = { text: FALLBACK[lang], source: "fallback", lang };
  const byKeywords = local ? { text: answerById(local.id, lang), source: "local", lang } : fallback;
  if (local && LOCAL_ONLY.has(local.id)) return byKeywords;

  const prev = messages.slice(0, -1).reverse().find((m) => m.role === "user")?.text;
  const id = await pickWithAi(question, prev);
  if (id === undefined) return byKeywords; // sin IA: como antes, por palabras clave
  const picked = id && answerById(id, lang);
  return picked ? { text: picked, source: "ai", lang } : fallback;
}

// Pregunta a /api/pick qué respuesta preparada encaja: su id, null si ninguna encaja
// o undefined si la IA no está disponible (sin API, límite alcanzado o error).
async function pickWithAi(q, prev) {
  if (!API) return undefined;
  try {
    const res = await fetch(`${API}/pick`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ q, prev }),
      signal: AbortSignal.timeout(8000),
    });
    const data = res.ok ? await res.json() : null;
    return data && !data.error ? data.id : undefined;
  } catch {
    return undefined;
  }
}
