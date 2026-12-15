import Reveal from "./Reveal";

// Frase personal entre el stack y el contacto. Las palabras clave van entre {llaves} en content.js
// y se resaltan con el color de acento de la temporada.
const marked = (text) =>
  text.split(/\{([^}]+)\}/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));

export default function Manifesto({ t }) {
  return (
    <section className="section manifesto" id="manifesto" aria-label={t.label}>
      <blockquote className="manifesto__quote">
        <p>
          <Reveal as="span" className="manifesto__lead">{t.lead}</Reveal>{" "}
          <Reveal as="span" delay={180} className="manifesto__point">{marked(t.point)}</Reveal>
        </p>
        <Reveal as="footer" delay={360} className="manifesto__by">Jose Messa</Reveal>
      </blockquote>
    </section>
  );
}
