import {
  siPhp,
  siComposer,
  siNodedotjs,
  siHtml5,
  siCss,
  siGooglemaps,
  siOpenstreetmap,
  siWordpress,
  siCodeigniter,
  siMongodb,
  siMysql,
  siRedis,
  siJavascript,
  siJquery,
  siReact,
  siBootstrap,
  siLeaflet,
  siStripe,
  siGit,
  siLinux,
  siVite,
  siClaude,
} from "simple-icons";
import Reveal from "./Reveal";

const logos = [
  siPhp, siCodeigniter, siComposer, siNodedotjs, siMongodb, siMysql, siRedis,
  siJavascript, siReact, siJquery, siHtml5, siCss, siBootstrap, siLeaflet,
  siGooglemaps, siOpenstreetmap, siStripe, siWordpress, siGit, siLinux, siVite, siClaude,
];

const LogoRow = ({ hidden }) => (
  <ul className="marquee__row" aria-hidden={hidden || undefined}>
    {logos.map((l) => (
      <li key={l.slug} title={l.title}>
        <svg viewBox="0 0 24 24" role="img" aria-label={hidden ? undefined : l.title}>
          <path d={l.path} />
        </svg>
        <span>{l.title}</span>
      </li>
    ))}
  </ul>
);

export default function Stack({ t }) {
  return (
    <section className="section stack" id="stack">
      <Reveal as="h2" className="section__title">{t.title}</Reveal>

      <div className="marquee">
        <div className="marquee__track">
          <LogoRow />
          <LogoRow hidden />
        </div>
      </div>

      <div className="stack__groups">
        {t.groups.map((g, i) => (
          <Reveal key={g.name} delay={i * 70} className="stack__group">
            <h3>{g.name}</h3>
            <ul className="tags">
              {g.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
