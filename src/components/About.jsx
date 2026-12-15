import Reveal from "./Reveal";
import fotoSetup from "../assets/Imagenes/foto-setup.webp";

function Pad() {
  return (
    <svg className="file__pad" viewBox="0 0 64 40" aria-hidden="true">
      <path d="M18 4h28a16 16 0 0 1 15 21l-3 8a6 6 0 0 1-10 2l-5-6H21l-5 6a6 6 0 0 1-10-2l-3-8A16 16 0 0 1 18 4Z" />
      <path d="M16 14v10M11 19h10" />
      <circle cx="44" cy="16" r="1.8" />
      <circle cx="50" cy="21" r="1.8" />
    </svg>
  );
}

export default function About({ t, stamp }) {
  const f = t.file;
  return (
    <section className="section about" id="about">
      <Reveal className="about__media">
        <article className="file" aria-label={f.label}>
          <header className="file__head">
            <span>{f.label}</span>
            <Pad />
          </header>
          <p className="file__name">{f.name}</p>
          <dl className="file__rows">
            {f.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="file__note">{f.note}</p>
          <img className="file__photo" src={fotoSetup} alt="Jose en su setup de trabajo" />
          <span className="file__stamp" aria-hidden="true">{stamp || f.stamp}</span>
        </article>
      </Reveal>

      <div className="about__text">
        <Reveal as="h2" className="section__title">{t.title}</Reveal>
        <Reveal delay={80}><p className="lead">{t.p1}</p></Reveal>
        <Reveal delay={140}><p>{t.p2}</p></Reveal>
        <Reveal delay={200}><p>{t.p3}</p></Reveal>

        <Reveal delay={260}>
          <pre className="code" aria-label="Live.forEach(day => learning += growth)">
            <code>
              <span className="code__k">Live</span>.<span className="code__f">forEach</span>((day) {"=>"} {"{"}
              {"\n  "}learning <span className="code__a">+=</span> growth;
              {"\n"}{"}"});
            </code>
          </pre>
        </Reveal>
      </div>
    </section>
  );
}
