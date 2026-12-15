import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, PaperPlaneRight, X } from "@phosphor-icons/react";
import photo from "../assets/Imagenes/foto-avatar.webp";
import { contact } from "../content.js";
import { ask, hasAI, logTurn, newChat, saving } from "./api.js";

const MAX = 500; // caracteres por pregunta

// La conversación se guarda solo durante la visita (sessionStorage): sobrevive a recargar
// la página y se borra al cerrar la pestaña.
const STORE = "chat-messages";
const load = () => {
  try {
    const m = JSON.parse(sessionStorage.getItem(STORE));
    return Array.isArray(m) ? m.filter((x) => x && typeof x.text === "string" && (x.role === "user" || x.role === "assistant")) : [];
  } catch { return []; }
};

// Convierte emails y enlaces del texto en <a>, sin meter HTML. Acepta enlaces sin
// "https://" de los sitios que salen en las respuestas (linkedin.com/..., wa.me/..., t.me/...).
const LINK = /(https?:\/\/[^\s)]+|(?:www\.)?(?:linkedin\.com|wa\.me|t\.me|zoddak\.com)[^\s),]*|[\w.+-]+@[\w-]+\.[\w.]+)/g;
function Linkified({ text }) {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return part;
    const clean = part.replace(/[.,]$/, "");
    const tail = part.slice(clean.length);
    const href = clean.includes("@") && !clean.includes("/") ? `mailto:${clean}`
      : clean.startsWith("http") ? clean : `https://${clean}`;
    return (
      <span key={i}>
        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{clean}</a>{tail}
      </span>
    );
  });
}

export default function ChatPanel({ t, lang, open, onClose }) {
  // El saludo no se guarda como mensaje: así cambia de idioma con la web.
  const [messages, setMessages] = useState(load);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const field = useRef(null);

  // Al abrir: foco en el campo. Escape cierra.
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => field.current?.focus());
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(id); document.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  // Guardar la conversación de esta visita.
  useEffect(() => {
    try {
      if (messages.length) sessionStorage.setItem(STORE, JSON.stringify(messages));
      else sessionStorage.removeItem(STORE);
    } catch { /* almacenamiento no disponible: el chat funciona igual */ }
  }, [messages]);

  // Bajar hasta el último mensaje.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (raw) => {
    const text = raw.trim().slice(0, MAX);
    if (!text || busy) return;
    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    if (field.current) field.current.style.height = "";
    setBusy(true);
    // Las respuestas locales son instantáneas: una pequeña pausa hace que se lea como un chat.
    const [reply] = await Promise.all([ask(next, lang), new Promise((r) => setTimeout(r, hasAI ? 0 : 650))]);
    setMessages((m) => [...m, { role: "assistant", text: reply.text }]);
    setBusy(false);
    logTurn(text, reply);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  // El campo crece con el texto hasta 5 líneas.
  const onInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = "";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 132)}px`;
  };

  return (
    <section
      id="chat-panel"
      className={`chat${open ? " chat--open" : ""}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="chat-title"
      aria-hidden={!open}
    >
      <header className="chat__head">
        <img className="chat__avatar" src={photo} alt="" width="40" height="40" />
        <div className="chat__who">
          <h2 id="chat-title" className="chat__title">{t.title}</h2>
          <p className="chat__subtitle">{t.subtitle}</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="chat__close" onClick={() => { setMessages([]); newChat(); field.current?.focus(); }}
            aria-label={t.reset} title={t.reset} disabled={busy}>
            <ArrowCounterClockwise size={18} />
          </button>
        )}
        <button type="button" className="chat__close" onClick={onClose} aria-label={t.close} title={t.close}>
          <X size={18} />
        </button>
      </header>

      <div className="chat__log" ref={log} role="log" aria-live="polite" aria-relevant="additions">
        <p className="chat__msg chat__msg--bot">{t.greeting}</p>
        {messages.map((m, i) => (
          <p key={i} className={`chat__msg chat__msg--${m.role === "user" ? "user" : "bot"}`}>
            {m.role === "user" ? m.text : <Linkified text={m.text} />}
          </p>
        ))}
        {busy && (
          <p className="chat__msg chat__msg--bot chat__typing" aria-label={t.typing}>
            <span /><span /><span />
          </p>
        )}
        {messages.length === 0 && (
          <div className="chat__suggest">
            {t.suggestions.map((s) => (
              <button key={s} type="button" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <label htmlFor="chat-input" className="sr-only">{t.inputLabel}</label>
        <textarea
          id="chat-input"
          ref={field}
          rows="1"
          value={input}
          maxLength={MAX}
          placeholder={t.placeholder}
          onChange={onInput}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="chat__send" disabled={!input.trim() || busy} aria-label={t.send}>
          <PaperPlaneRight size={18} weight="fill" />
        </button>
      </form>
      <p className="chat__note">
        {t.note} <a href={`mailto:${contact.email}`}>{t.noteLink}</a>.{saving && ` ${t.privacy}`}
      </p>
    </section>
  );
}
