import { ArrowDown, GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import photo from "../assets/Imagenes/foto-hero.webp";
import { contact } from "../content";
import SeasonBadge from "../seasons/SeasonBadge";

export default function Hero({ t, cta, season, lang, fx }) {
  return (
    <section className="hero" id="top">
      {fx}
      <div className="hero__text">
        <SeasonBadge {...season} lang={lang} t={t.deco} />
        <h1 className="hero__title">
          <span className="hero__line">{t.hello}</span>
          <span className="hero__line hero__line--muted">{t.role}</span>
        </h1>
        <p className="hero__sub">{t.sub}</p>
        <div className="hero__actions">
          <a href="#experience" className="btn btn--primary">
            {t.primary} <ArrowDown size={16} weight="bold" />
          </a>
          <a href={`mailto:${contact.email}`} className="btn btn--ghost">{cta}</a>
          <span className="hero__social">
            <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="icon-btn">
              <GithubLogo size={20} />
            </a>
            <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="icon-btn">
              <LinkedinLogo size={20} />
            </a>
          </span>
        </div>
      </div>

      <figure className="hero__media">
        <img src={photo} alt={t.photoAlt} width="924" height="1027" />
      </figure>
    </section>
  );
}
