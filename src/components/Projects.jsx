import { Boat, PawPrint, TelegramLogo } from "@phosphor-icons/react";
import Reveal from "./Reveal";

const icons = { embarcapp: Boat, adoption: PawPrint, telegram: TelegramLogo };

export default function Projects({ t }) {
  return (
    <section className="section projects" id="projects">
      <Reveal as="h2" className="section__title">{t.title}</Reveal>
      <Reveal delay={60}><p className="projects__intro">{t.intro}</p></Reveal>

      <ol className="projects__list">
        {t.items.map((p, i) => {
          const Icon = icons[p.key];
          return (
            <Reveal as="li" key={p.key} delay={120 + i * 70} className="project">
              <span className="project__num">{String(i + 1).padStart(2, "0")}</span>
              <Icon size={28} weight="duotone" className="project__icon" />
              <div className="project__body">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
              <span className="project__kind">{p.kind}</span>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}
