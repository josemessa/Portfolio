import "@fontsource-variable/geist";
import "./styles.css";
import { useEffect } from "react";
import usePrefs from "./hooks/usePrefs";
import { startTracking } from "./track";
import useSeason from "./seasons/useSeason";
import SeasonFx from "./seasons/SeasonFx";
import DevThemePicker from "./seasons/DevThemePicker";
import ChatLauncher from "./chat/ChatLauncher";
import { content } from "./content";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Stack from "./components/Stack";
import Manifesto from "./components/Manifesto";
import Contact from "./components/Contact";

export default function App() {
  const prefs = usePrefs();
  const t = content[prefs.lang];
  // Estadísticas para el backoffice (solo con Worker configurado): una vez, al cargar.
  useEffect(() => { startTracking(prefs.lang); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const season = useSeason();
  const deco = season.off ? null : season.theme;
  // Partículas solo en el hero y en contacto (place: dónde va cada lienzo).
  const fx = (place) => deco && <SeasonFx fx={deco.fx} theme={prefs.theme} place={place} />;

  return (
    <>
      <a className="skip" href="#experience">{t.nav.experience}</a>
      <Nav t={t.nav} {...prefs} />
      <main>
        <Hero t={t.hero} quick={t.quick} cvFile={t.cv.file} cta={t.nav.cta} season={season} lang={prefs.lang} fx={fx("hero")} />
        <About t={t.about} stamp={deco?.stamp?.[prefs.lang]} />
        <Experience t={t.experience} />
        <Projects t={t.projects} />
        <Stack t={t.stack} />
        <Manifesto t={t.manifesto} />
        <Contact t={t.contactSection} cvFile={t.cv.file} footer={t.footer} fx={fx("contact")} />
      </main>
      <ChatLauncher t={t.chat} lang={prefs.lang} />
      <DevThemePicker t={t.picker} lang={prefs.lang} />
    </>
  );
}
