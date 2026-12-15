// Cómo responde el chat:
// - Si hay IA configurada (VITE_CHAT_API = URL del Worker de chat-worker/), le pregunta a ella.
// - Si no la hay, o falla (sin cuota, sin red...), responde con las preguntas de faq.js.

import { guessLang, localAnswer } from "./faq.js";

const API = import.meta.env.VITE_CHAT_API;
const TIMEOUT = 20000;
const HISTORY = 8; // mensajes previos que se envían como contexto

export const hasAI = Boolean(API);

// messages: [{ role: "user" | "assistant", text }]. Devuelve { text, source: "ai" | "local" }.
export async function ask(messages, lang) {
  const question = messages[messages.length - 1].text;
  // Responder en el idioma de la pregunta. Si es ambigua ("a otro pais??"), seguir en el
  // idioma de los mensajes anteriores del usuario y, si tampoco lo dicen, en el de la web.
  for (const m of messages) if (m.role === "user") lang = guessLang(m.text, lang);
  if (!API) return { text: localAnswer(question, lang), source: "local" };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(API, {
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
    return { text: data.reply, source: "ai" };
  } catch {
    return { text: localAnswer(question, lang), source: "local" };
  } finally {
    clearTimeout(timer);
  }
}
