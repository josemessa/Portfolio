import {
  Sparkle,
  ArrowsClockwise,
  AddressBook,
  Buildings,
  CreditCard,
  EnvelopeSimple,
  Browsers,
  Calculator,
  ArrowUpRight,
} from "@phosphor-icons/react";
import Reveal from "./Reveal";

// Mueve un foco de luz con el puntero escribiendo variables CSS, sin re-render de React.
const spotlight = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const cells = [
  { key: "ai", Icon: Sparkle, className: "cell--ai" },
  { key: "migration", Icon: ArrowsClockwise, className: "cell--migration" },
  { key: "crm", Icon: AddressBook, className: "cell--crm" },
  { key: "portals", Icon: Buildings, className: "cell--portals" },
  { key: "payments", Icon: CreditCard, className: "cell--payments" },
  { key: "comms", Icon: EnvelopeSimple, className: "cell--comms" },
  { key: "sites", Icon: Browsers, className: "cell--sites" },
  { key: "valuations", Icon: Calculator, className: "cell--valuations" },
];

export default function Experience({ t }) {
  return (
    <section className="section experience" id="experience">
      <Reveal as="h2" className="section__title">{t.title}</Reveal>

      <Reveal className="job">
        <div className="job__head">
          <p className="job__period">{t.period}</p>
          <h3 className="job__role">
            {t.role} <span className="job__at">@ {t.company}</span>
          </h3>
          <p className="job__summary">{t.summary}</p>
          <a className="link" href="https://zoddak.com" target="_blank" rel="noreferrer" data-track="zoddak">
            {t.visit} <ArrowUpRight size={14} weight="bold" />
          </a>
        </div>
        <dl className="job__stats">
          {t.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.value}</dt>
              <dd>{s.label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <div className="bento">
        {cells.map(({ key, Icon, className }, i) => (
          <Reveal key={key} delay={i * 60} className={`cell ${className}`} onPointerMove={spotlight}>
            <Icon size={26} weight="duotone" className="cell__icon" />
            <h4>{t.items[key].title}</h4>
            <p>{t.items[key].body}</p>
            {t.items[key].link && (
              <a className="link cell__link" href={t.items[key].link.href} target="_blank" rel="noreferrer" data-track={`ejemplo-${key === "sites" ? "webs" : key}`}>
                {t.items[key].link.label} <ArrowUpRight size={14} weight="bold" />
              </a>
            )}
          </Reveal>
        ))}
        <Reveal delay={cells.length * 60} className="cell cell--more" onPointerMove={spotlight}>
          <h4>{t.items.more.title}</h4>
          <ul className="tags">
            {t.items.more.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
