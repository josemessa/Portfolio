import "@fontsource-variable/geist";
import "./styles.css";
import usePrefs from "./hooks/usePrefs";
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

  return (
    <>
      <a className="skip" href="#experience">{t.nav.experience}</a>
      <Nav t={t.nav} {...prefs} />
      <main>
        <Hero t={t.hero} cta={t.nav.cta} />
        <About t={t.about} />
        <Experience t={t.experience} />
        <Projects t={t.projects} />
        <Stack t={t.stack} />
        <Contact t={t.contactSection} footer={t.footer} />
      </main>
    </>
  );
}
