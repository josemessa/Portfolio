import { useRef } from "react";
import { Timer, X, EnvelopeSimple, LinkedinLogo, FilePdf, ArrowDown } from "@phosphor-icons/react";
import photo from "../assets/Imagenes/foto.webp";
import { contact } from "../content";

// «Modo recruiter»: toda la web resumida en una tarjeta para quien tiene prisa.
// <dialog> nativo: atrapa el foco, se cierra con Esc y queda por encima de todo.
export default function QuickCard({ t, cvFile }) {
  const ref = useRef(null);
  const open = () => ref.current?.showModal();
  const close = () => ref.current?.close();
  // Clic en el fondo oscuro (fuera de la tarjeta) cierra.
  const onBackdrop = (e) => { if (e.target === ref.current) close(); };
  const cv = cvFile && `${import.meta.env.BASE_URL}${cvFile}`;

  return (
    <>
      <button type="button" className="btn btn--ghost" onClick={open} data-track="recruiter-abrir">
        <Timer size={16} weight="bold" /> {t.open}
      </button>

      <dialog ref={ref} className="quick" aria-labelledby="quick-title" onClick={onBackdrop}>
        <div className="quick__card">
          <button type="button" className="icon-btn quick__x" onClick={close} aria-label={t.close}>
            <X size={18} weight="bold" />
          </button>

          <div className="quick__cols">
            <div className="quick__main">
              <header className="quick__head">
                <img src={photo} alt="" width="64" height="64" className="quick__photo" />
                <div>
                  <h2 id="quick-title" className="quick__title">{t.title}</h2>
                  <p className="quick__role">{t.role}</p>
                </div>
              </header>

              <p className="quick__status">{t.status}</p>

              <dl className="quick__facts">
                {t.facts.map(([label, value, detail]) => (
                  <div key={label} className="quick__fact">
                    <dt>{label}</dt>
                    <dd>
                      <strong>{value}</strong>
                      <span>{detail}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <h3 className="quick__label">{t.stackLabel}</h3>
              <ul className="quick__stack">
                {t.stack.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>

            <div className="quick__side">
              <h3 className="quick__label">{t.highlightsLabel}</h3>
              <ul className="quick__list">
                {t.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>

              <h3 className="quick__label">{t.attitudesLabel}</h3>
              <ul className="quick__list">
                {t.attitudes.map(([title, text]) => (
                  <li key={title}><strong>{title}:</strong> {text}</li>
                ))}
              </ul>
              <p className="quick__motto">{t.motto}</p>
            </div>
          </div>

          <div className="quick__actions">
            <a href={`mailto:${contact.email}`} className="btn btn--primary" data-track="recruiter-email">
              <EnvelopeSimple size={16} weight="bold" /> {t.email}
            </a>
            {cv && (
              <a href={cv} download className="btn btn--ghost" data-track="recruiter-cv">
                <FilePdf size={16} weight="bold" /> {t.cv}
              </a>
            )}
            <a href={contact.linkedin} target="_blank" rel="noreferrer" className="icon-btn" aria-label="LinkedIn" data-track="recruiter-linkedin">
              <LinkedinLogo size={20} />
            </a>
            <a href="#experience" className="link quick__full" onClick={close}>
              {t.full} <ArrowDown size={14} weight="bold" />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
