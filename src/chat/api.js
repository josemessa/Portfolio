// Cómo responde el chat: siempre con las respuestas preparadas de faq.js (decisión de Jose:
// sin IA, para que todo lo que diga sea suyo). Con Worker configurado (VITE_CHAT_API), cada
// pregunta y su respuesta se guardan para el backoffice (salvo con ?notrack=1).

import { sendToApi, tracking, visitId } from "../track.js";
import { FALLBACK, guessLang, localAnswer } from "./faq.js";

// Las conversaciones solo se guardan si hay Worker y no se ha desactivado el registro.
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
// source: "local" si hay respuesta preparada, "fallback" si no (el backoffice las lista para añadir más).
export async function ask(messages, lang) {
  const question = messages[messages.length - 1].text;
  // Responder en el idioma de la pregunta. Si es ambigua ("a otro pais??"), seguir en el
  // idioma de los mensajes anteriores del usuario y, si tampoco lo dicen, en el de la web.
  for (const m of messages) if (m.role === "user") lang = guessLang(m.text, lang);
  const text = localAnswer(question, lang);
  return { text, source: text === FALLBACK[lang] ? "fallback" : "local", lang };
}
