// Cómo responde el chat:
// - Si hay Worker configurado (VITE_CHAT_API = URL del Worker de chat-worker/), le pregunta a la IA.
// - Si no lo hay, o falla (sin cuota, sin red...), responde con las preguntas de faq.js.
// Con Worker, cada pregunta y su respuesta se guardan para el backoffice (salvo con ?notrack=1).

import { API, sendToApi, tracking, visitId } from "../track.js";
import { guessLang, localAnswer } from "./faq.js";
const TIMEOUT = 20000;
const HISTORY = 8; // mensajes previos que se envían como contexto

export const hasAI = Boolean(API);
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

// messages: [{ role: "user" | "assistant", text }]. Devuelve { text, source: "ai" | "local", lang }.
export async function ask(messages, lang) {
  const question = messages[messages.length - 1].text;
  // Responder en el idioma de la pregunta. Si es ambigua ("a otro pais??"), seguir en el
  // idioma de los mensajes anteriores del usuario y, si tampoco lo dicen, en el de la web.
  for (const m of messages) if (m.role === "user") lang = guessLang(m.text, lang);
  if (!API) return { text: localAnswer(question, lang), source: "local", lang };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lang,
        messages: messages.slice(-HISTORY).map(({ role, text }) => ({ role, content: text })),
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.reply) throw new Error("sin respuesta");
    return { text: data.reply, source: "ai", lang };
  } catch {
    return { text: localAnswer(question, lang), source: "local", lang };
  } finally {
    clearTimeout(timer);
  }
}
