import { useState } from "react";
import { Sun, Moon, List, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { contact } from "../content";

export default function Nav({ t, lang, theme, toggleLang, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav__inner">
        <a href="#top" className="nav__brand" aria-label="Jose Messa, Full stack developer" onClick={close}>
          <Logo className="nav__logo" />
          <span className="nav__role">Full stack developer</span>
        </a>

        <nav className={`nav__links ${open ? "is-open" : ""}`} aria-label="Principal">
          <a href="#about" onClick={close}>{t.about}</a>
          <a href="#experience" onClick={close}>{t.experience}</a>
          <a href="#projects" onClick={close}>{t.projects}</a>
          <a href="#stack" onClick={close}>{t.stack}</a>
          <a href={`mailto:${contact.email}`} className="btn btn--primary btn--sm nav__cta" onClick={close} data-track="email-nav">
            {t.cta}
          </a>
        </nav>

        <div className="nav__tools">
          <button className="icon-btn icon-btn--text" onClick={toggleLang} aria-label={`${lang === "es" ? "EN" : "ES"}: ${t.lang}`} title={t.lang} data-track="idioma">
            {lang === "es" ? "EN" : "ES"}
          </button>
          <button className="icon-btn" onClick={toggleTheme} aria-label={t.theme} title={t.theme} data-track="modo">
            {theme === "dark" ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
          </button>
          <button
            className="icon-btn nav__burger"
            onClick={() => setOpen((o) => !o)}
            aria-label={t.menu}
            aria-expanded={open}
          >
            {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </div>
    </header>
  );
}
