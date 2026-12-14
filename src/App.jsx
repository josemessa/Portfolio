import "@fontsource-variable/geist";
import "./styles.css";
import usePrefs from "./hooks/usePrefs";
import useSeason from "./seasons/useSeason";
import SeasonArt from "./seasons/SeasonArt";
import { content } from "./content";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Stack from "./components/Stack";
import Contact from "./components/Contact";

export default function App() {
  const prefs = usePrefs();
  const t = content[prefs.lang];
  const season = useSeason();
  const deco = season.off ? null : season.theme;
  // Dibujos grandes de temporada solo en el hero y en contacto.
  const art = (place) => deco && <SeasonArt art={deco.art} theme={prefs.theme} place={place} />;

  return (
    <>
      <a className="skip" href="#experience">{t.nav.experience}</a>
      <Nav t={t.nav} {...prefs} />
      <main>
        <Hero t={t.hero} cta={t.nav.cta} season={season} lang={prefs.lang} fx={art("hero")} />
        <About t={t.about} stamp={deco?.stamp?.[prefs.lang]} />
        <Experience t={t.experience} />
        <Projects t={t.projects} />
        <Stack t={t.stack} />
        <Contact t={t.contactSection} footer={t.footer} fx={art("contact")} />
      </main>
    </>
  );
}
