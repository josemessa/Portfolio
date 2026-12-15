import { useEffect, useRef, useState } from "react";
import { ArrowDown, CaretDown, LinkedinLogo } from "@phosphor-icons/react";
import photo from "../assets/Imagenes/foto.webp";
import { contact } from "../content";
import SeasonBadge from "../seasons/SeasonBadge";
import QuickCard from "./QuickCard";

export default function Hero({ t, quick, cvFile, cta, season, lang, fx }) {
  // Flecha de «hay más abajo»: visible solo mientras no se ha empezado a bajar.
  const mark = useRef(null);
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAtTop(e.isIntersecting));
    io.observe(mark.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="hero" id="top">
      <span ref={mark} className="hero__mark" aria-hidden="true" />
      {fx}
      <div className="hero__badge">
        <SeasonBadge {...season} lang={lang} t={t.deco} />
      </div>
      <div className="hero__text">
        <h1 className="hero__title">
          <span className="hero__line">{t.hello}</span>
          <span className="hero__line hero__line--muted">{t.role}</span>
        </h1>
        <p className="hero__sub">{t.sub}</p>
        <div className="hero__actions">
          <a href="#experience" className="btn btn--primary" data-track="ver-experiencia">
            {t.primary} <ArrowDown size={16} weight="bold" />
          </a>
          <a href={`mailto:${contact.email}`} className="btn btn--ghost" data-track="email-hero">{cta}</a>
          <QuickCard t={quick} cvFile={cvFile} />
          <span className="hero__social">
            <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="icon-btn" data-track="linkedin-hero">
              <LinkedinLogo size={20} />
            </a>
          </span>
        </div>
      </div>

      <a href="#about" className={`hero__scroll ${atTop ? "" : "is-hidden"}`} aria-label={t.scroll} title={t.scroll}
        tabIndex={atTop ? 0 : -1} data-track="bajar">
        <CaretDown size={20} weight="bold" />
      </a>

      <figure className="hero__media">
        <img src={photo} alt={t.photoAlt} width="746" height="900" />
      </figure>
    </section>
  );
}
