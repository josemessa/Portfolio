import { useState } from "react";
import { Copy, Check, LinkedinLogo, WhatsappLogo, TelegramLogo, FilePdf } from "@phosphor-icons/react";
import Reveal from "./Reveal";
import Logo from "./Logo";
import { contact } from "../content";

export default function Contact({ t, cvFile, footer, fx }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <>
      <section className="section contact" id="contact">
        {fx}
        <Reveal as="h2" className="contact__title">{t.title}</Reveal>
        <Reveal delay={80}><p className="contact__body">{t.body}</p></Reveal>
        <Reveal delay={140} className="contact__actions">
          <a href={`mailto:${contact.email}`} className="btn btn--primary btn--lg" data-track="email-contacto">{t.cta}</a>
          <button type="button" className="btn btn--ghost btn--lg" onClick={copy} aria-live="polite" data-track="copiar-email">
            {copied ? <Check size={18} weight="bold" /> : <Copy size={18} />}
            {copied ? t.copied : t.copy}
          </button>
        </Reveal>
        <Reveal delay={200} className="contact__social">
          <a href={contact.linkedin} target="_blank" rel="noreferrer" data-track="linkedin"><LinkedinLogo size={20} /> LinkedIn</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer" data-track="whatsapp"><WhatsappLogo size={20} /> WhatsApp</a>
          <a href={contact.telegram} target="_blank" rel="noreferrer" data-track="telegram"><TelegramLogo size={20} /> Telegram</a>
        </Reveal>
        {cvFile && (
          <Reveal delay={260} className="contact__cv">
            <a href={`${import.meta.env.BASE_URL}${cvFile}`} download className="link" data-track="cv-contacto">
              <FilePdf size={18} /> {t.cv}
            </a>
          </Reveal>
        )}
      </section>

      <footer className="footer">
        <Logo className="footer__logo" />
        <p>© {new Date().getFullYear()} Jose Messa. {footer}</p>
      </footer>
    </>
  );
}
