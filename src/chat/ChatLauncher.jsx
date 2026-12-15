import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ChatCircleDots } from "@phosphor-icons/react";

// Botón flotante abajo a la izquierda. La ventana del chat se descarga la primera vez que
// se abre (o al pasar el ratón por encima) y se queda montada para no perder la conversación.
const loadPanel = () => import("./ChatPanel");
const ChatPanel = lazy(loadPanel);

export default function ChatLauncher({ t, lang }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef(null);

  const show = () => { setLoaded(true); setOpen(true); };
  const hide = useCallback(() => setOpen(false), []);
  const wasOpen = useRef(false);

  // Al cerrar, el foco vuelve al botón (cuando ya ha dejado de estar oculto).
  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`chat-launch${open ? " chat-launch--hidden" : ""}`}
        onClick={show}
        data-track="chat-abrir"
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        aria-label={t.openLabel}
        aria-expanded={open}
        aria-controls="chat-panel"
      >
        <ChatCircleDots size={22} weight="fill" aria-hidden="true" />
        <span>{t.open}</span>
      </button>
      {loaded && (
        <Suspense fallback={null}>
          <ChatPanel t={t} lang={lang} open={open} onClose={hide} />
        </Suspense>
      )}
    </>
  );
}
