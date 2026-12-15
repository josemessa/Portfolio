// Genera el CV en PDF (español e inglés) a partir de los textos de src/content.js.
// Uso: npm run cv  (se ejecuta solo antes de cada despliegue).
// Necesita Google Chrome instalado; si está en otra ruta, indícala con CHROME_PATH.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { content, contact } from "../src/content.js";
import { LOGO_VIEWBOX, LOGO_TOP, LOGO_BODY } from "../src/components/logoPaths.js";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as si from "simple-icons";
import {
  Sparkle, ArrowsClockwise, AddressBook, Buildings, CreditCard, EnvelopeSimple, Browsers, Calculator,
  Handshake, Wrench, Timer, Lightbulb, ChatsCircle, WhatsappLogo, LinkedinLogo, TelegramLogo, Globe, MapPin, Laptop,
} from "@phosphor-icons/react";

const root = fileURLToPath(new URL("..", import.meta.url));
const ACCENT = "#ec5a2b";
const b64 = (path) => readFileSync(root + path).toString("base64");
const font = b64("node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2");
const fontExt = b64("node_modules/@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2");
const photo = b64("src/assets/Imagenes/foto.webp");

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const strip = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
// El manifiesto marca palabras con {llaves}: en el CV van resaltadas.
const marks = (s) => esc(s).replace(/\{([^}]+)\}/g, "<em>$1</em>");

// Iconos de Phosphor (los mismos de la web) convertidos a SVG.
const icon = (Icon, size = 14, weight = "bold") => renderToStaticMarkup(h(Icon, { size, weight }));
const ITEM_ICONS = { ai: Sparkle, migration: ArrowsClockwise, crm: AddressBook, portals: Buildings, payments: CreditCard, comms: EnvelopeSimple, sites: Browsers, valuations: Calculator };
const ATT_ICONS = [Handshake, Wrench, Timer, Lightbulb, ChatsCircle];
// Logos de Simple Icons para el stack (las tecnologías sin logo van solo con texto).
const LOGOS = {
  "PHP 8": si.siPhp, "CodeIgniter 4": si.siCodeigniter, "CodeIgniter 3": si.siCodeigniter, Composer: si.siComposer,
  "Node.js": si.siNodedotjs, JavaScript: si.siJavascript, jQuery: si.siJquery, React: si.siReact,
  "HTML y CSS": si.siHtml5, "HTML & CSS": si.siHtml5, "HTML and CSS": si.siHtml5, Bootstrap: si.siBootstrap, Leaflet: si.siLeaflet,
  MongoDB: si.siMongodb, MySQL: si.siMysql, Redis: si.siRedis, Stripe: si.siStripe, "Google Maps": si.siGooglemaps,
  Git: si.siGit, Linux: si.siLinux, Vite: si.siVite, "Claude Code": si.siClaude,
};
const logo = (name) => {
  const l = LOGOS[name];
  return l ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l.path}"/></svg>` : "";
};

function html(t, lang) {
  const cv = t.cv;
  const ex = t.experience;
  const entries = Object.entries(ex.items);
  const more = entries.find(([, i]) => i.tags)?.[1];
  const blocks = entries.filter(([, i]) => !i.tags);
  const [intro, ...rest] = ex.summary.split(". ");
  const stats = [...ex.stats.map((s) => [s.value, s.label]), cv.training];
  const tg = contact.telegram.split("/").pop();
  const contactRows = [
    [EnvelopeSimple, contact.email, `mailto:${contact.email}`],
    [WhatsappLogo, contact.phone, contact.whatsapp],
    [LinkedinLogo, strip(contact.linkedin), contact.linkedin],
    [TelegramLogo, "@" + tg, contact.telegram],
    [Globe, strip(contact.web), contact.web],
    [MapPin, cv.location, null],
    [Laptop, cv.setup, null],
  ];

  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${esc(cv.docTitle)}</title>
<style>
@font-face { font-family: Geist; font-weight: 100 900; src: url(data:font/woff2;base64,${font}) format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: Geist; font-weight: 100 900; src: url(data:font/woff2;base64,${fontExt}) format("woff2");
  unicode-range: U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }
@page { size: A4; margin: 0; }
:root { --ink: #16161a; --muted: #62626d; --line: #e6e6ea; --accent: ${ACCENT}; --side: 66mm;
  --dark: #141417; --dtext: #ededee; --dmuted: #a2a2ab; --daccent: #ff6b3d; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Geist, system-ui, sans-serif; font-size: 8.4pt; line-height: 1.42; color: var(--ink); }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }
svg { display: block; flex-shrink: 0; }

/* Columna oscura: un fondo fijo se repite en cada hoja impresa. */
.side-bg { position: fixed; top: 0; left: 0; bottom: 0; width: var(--side); background: var(--dark); }
.sheet { position: relative; display: grid; grid-template-columns: var(--side) 1fr; }
aside, main { padding: 12mm 7mm 11mm; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
main { padding: 11mm 12mm 10mm 9mm; }

aside { color: var(--dtext); font-size: 7.9pt; }
.photo { width: 100%; aspect-ratio: 1; border-radius: 4mm; object-fit: cover; object-position: top; filter: grayscale(1) contrast(1.05); display: block; }
aside h2 { font-size: 7pt; font-weight: 650; text-transform: uppercase; letter-spacing: .12em; color: var(--daccent);
  margin: 6.5mm 0 2.6mm; display: flex; align-items: center; gap: 2mm; break-after: avoid; }
aside h2::after { content: ""; flex: 1; height: .5pt; background: rgb(255 255 255 / .14); }
.contact li { display: flex; gap: 2.2mm; align-items: flex-start; margin-bottom: 1.9mm; overflow-wrap: anywhere; }
.contact svg { color: var(--daccent); margin-top: .3mm; }
.group { margin-bottom: 2.8mm; break-inside: avoid; }
.group b { display: block; font-size: 7pt; font-weight: 550; color: var(--dmuted); margin-bottom: 1.3mm; }
.chips { display: flex; flex-wrap: wrap; gap: 1.2mm; }
.chip { display: inline-flex; align-items: center; gap: 1.2mm; padding: .8mm 2mm; border-radius: 9mm;
  background: rgb(255 255 255 / .07); border: .5pt solid rgb(255 255 255 / .12); font-size: 7.2pt; }
.chip svg { width: 2.6mm; height: 2.6mm; fill: var(--dtext); opacity: .9; }
/* Formación empieza siempre en la segunda hoja. */
.page2 { break-before: page; }
.page2 > h2:first-child { margin-top: 0; }
.edu { position: relative; padding-left: 4mm; padding-bottom: 2.8mm; border-left: .6pt solid rgb(255 255 255 / .18); margin-left: 1mm; break-inside: avoid; }
.edu:last-child { border-left-color: transparent; padding-bottom: 0; }
.edu::before { content: ""; position: absolute; left: -1.25mm; top: .7mm; width: 1.9mm; height: 1.9mm; border-radius: 50%; background: var(--daccent); }
.edu strong { font-weight: 620; display: block; line-height: 1.3; }
.edu .when { color: var(--daccent); font-size: 7pt; font-weight: 550; }
.edu p { color: var(--dmuted); }
.langs li { display: flex; justify-content: space-between; margin-bottom: 1.2mm; }
.langs span:last-child { color: var(--dmuted); }
.before { color: var(--dmuted); }

.top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6mm; }
.name { font-size: 31pt; font-weight: 720; letter-spacing: -.045em; line-height: .95; }
.role { font-size: 13pt; font-weight: 560; color: var(--accent); margin-top: 2mm; letter-spacing: -.01em; }
.mark { width: 17mm; height: auto; margin-top: 1mm; }
.status { display: inline-flex; align-items: center; gap: 1.6mm; margin-top: 3.2mm; padding: 1mm 3.2mm; border-radius: 9mm;
  font-size: 7.8pt; font-weight: 600; background: color-mix(in srgb, var(--accent) 12%, white); }
.status::before { content: ""; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--accent); }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 6mm; border-top: .6pt solid var(--line); border-bottom: .6pt solid var(--line); }
.stat { padding: 2.4mm 3mm 2.4mm 0; }
.stat + .stat { padding-left: 4mm; border-left: .6pt solid var(--line); }
.stat strong { display: block; font-size: 17pt; font-weight: 700; letter-spacing: -.04em; line-height: 1.05; }
.stat span { color: var(--muted); font-size: 7.4pt; line-height: 1.3; display: block; margin-top: .6mm; }

main h2 { font-size: 7.4pt; font-weight: 680; text-transform: uppercase; letter-spacing: .12em; color: var(--accent);
  margin: 5mm 0 2.6mm; display: flex; align-items: center; gap: 2.5mm; break-after: avoid; }
main h2::after { content: ""; flex: 1; height: .6pt; background: var(--line); }
.profile { font-size: 9pt; line-height: 1.5; }

.job { display: flex; align-items: center; gap: 3mm; break-after: avoid; }
.job .co { width: 9mm; height: 9mm; border-radius: 2.4mm; background: var(--dark); color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 10pt; }
.job .what { flex: 1; }
.job strong { font-size: 10.5pt; font-weight: 650; display: block; line-height: 1.2; }
.job span { color: var(--muted); font-size: 7.8pt; }
.period { font-size: 7.6pt; font-weight: 600; padding: .8mm 2.4mm; border-radius: 9mm; border: .6pt solid var(--line); white-space: nowrap; }
.intro { color: var(--muted); margin: 2mm 0 3mm; }

.cards { columns: 2; column-gap: 2.6mm; }
.cards .card { display: inline-block; width: 100%; margin-bottom: 2.6mm; }
.card { border: .6pt solid var(--line); border-radius: 3mm; padding: 2.4mm 2.8mm; break-inside: avoid; background: #fff; }
.card .ic { width: 6.4mm; height: 6.4mm; border-radius: 1.8mm; display: grid; place-items: center; color: var(--accent);
  background: color-mix(in srgb, var(--accent) 11%, white); margin-bottom: 1.2mm; }
.card h3 { font-size: 8.6pt; font-weight: 650; margin-bottom: .8mm; letter-spacing: -.01em; }
.card p { font-size: 7.4pt; color: #3a3a42; line-height: 1.4; }
.tags { display: flex; flex-wrap: wrap; gap: 1.2mm; margin-top: .4mm; break-inside: avoid; }
.tags b { font-size: 7.4pt; font-weight: 650; margin-right: 1mm; align-self: center; }
.tag { font-size: 7.1pt; padding: .7mm 2mm; border-radius: 9mm; background: #f1f1f3; }

.projects { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.6mm; }
.projects .card h3 { margin-bottom: .2mm; }
.kind { font-size: 6.9pt; color: var(--accent); font-weight: 600; text-transform: uppercase; letter-spacing: .06em; display: block; margin-bottom: 1mm; }

.att { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 4mm; }
.att li { display: flex; gap: 2.2mm; break-inside: avoid; }
.att .ic { width: 6.4mm; height: 6.4mm; border-radius: 50%; display: grid; place-items: center; background: var(--dark); color: #fff; flex-shrink: 0; }
.att strong { display: block; font-size: 8.4pt; font-weight: 650; }
.att p { font-size: 7.6pt; color: #3a3a42; }

.motto { margin-top: 5mm; padding: 5mm 6mm; border-radius: 3mm; background: var(--dark); color: var(--dtext);
  font-size: 10.5pt; line-height: 1.4; letter-spacing: -.01em; break-inside: avoid; position: relative; }
.motto em { font-style: normal; color: var(--daccent); font-weight: 600; }
.foot { display: flex; justify-content: space-between; gap: 4mm; margin-top: 2.6mm; padding-top: 2.4mm;
  border-top: .5pt solid rgb(255 255 255 / .14); font-size: 7.3pt; color: var(--dmuted); letter-spacing: 0; }
.foot a { color: var(--dtext); font-weight: 650; border-bottom: .7pt solid var(--daccent); }
</style></head>
<body>
<div class="side-bg"></div>
<div class="sheet">
<aside>
  <img class="photo" src="data:image/webp;base64,${photo}" alt="">

  <h2>${esc(cv.contact)}</h2>
  <ul class="contact">
    ${contactRows.map(([I, text, href]) => `<li>${icon(I, 12)}${href ? `<a href="${href}">${esc(text)}</a>` : `<span>${esc(text)}</span>`}</li>`).join("\n    ")}
  </ul>

  <h2>${esc(cv.stack)}</h2>
  ${t.stack.groups.map((g) => `<div class="group"><b>${esc(g.name)}</b><div class="chips">${g.items.map((i) => `<span class="chip">${logo(i)}${esc(i)}</span>`).join("")}</div></div>`).join("\n  ")}

  <section class="page2">
  <h2>${esc(cv.education)}</h2>
  ${cv.educationItems.map(([what, where, when, note]) => `<div class="edu"><span class="when">${esc(when)}</span><strong>${esc(what)}</strong><p>${where ? esc(where) + ". " : ""}${esc(note)}</p></div>`).join("\n  ")}
  </section>

  <h2>${esc(cv.languages)}</h2>
  <ul class="langs">${cv.languageItems.map(([l, lvl]) => `<li><span>${esc(l)}</span><span>${esc(lvl)}</span></li>`).join("")}</ul>

  <h2>${esc(cv.before)}</h2>
  <p class="before">${esc(cv.beforeText)}</p>
</aside>

<main>
  <header class="top">
    <div>
      <h1 class="name">Jose Messa</h1>
      <p class="role">${esc(t.hero.role.replace(/\.$/, ""))}</p>
      <p class="status">${esc(t.quick.status)}</p>
    </div>
    <svg class="mark" viewBox="${LOGO_VIEWBOX}" aria-hidden="true"><path d="${LOGO_TOP}" fill="${ACCENT}"/><path d="${LOGO_BODY}" fill="#16161a"/></svg>
  </header>

  <div class="stats">
    ${stats.map(([v, l]) => `<div class="stat"><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join("")}
  </div>

  <h2>${esc(cv.profile)}</h2>
  <p class="profile">${esc(t.hero.sub)} ${esc(rest.join(". "))}</p>

  <h2>${esc(cv.experience)}</h2>
  <div class="job">
    <div class="co">Z</div>
    <div class="what"><strong>${esc(ex.role)}</strong><span>${esc(ex.company)} · zoddak.com</span></div>
    <span class="period">${esc(ex.period)}</span>
  </div>
  <p class="intro">${esc(intro)}.</p>
  <div class="cards">
    ${blocks.map(([k, i]) => `<div class="card"><div class="ic">${icon(ITEM_ICONS[k] || Sparkle, 13)}</div><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p></div>`).join("\n    ")}
  </div>
  ${more ? `<div class="tags"><b>${esc(cv.also)}</b>${more.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""}

  <h2>${esc(cv.projects)}</h2>
  <div class="projects">
    ${t.projects.items.map((p) => `<div class="card"><span class="kind">${esc(p.kind)}</span><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p></div>`).join("\n    ")}
  </div>

  <h2>${esc(cv.attitudes)}</h2>
  <ul class="att">
    ${t.quick.attitudes.map(([a, d], n) => `<li><span class="ic">${icon(ATT_ICONS[n] || Sparkle, 12)}</span><div><strong>${esc(a)}</strong><p>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</p></div></li>`).join("\n    ")}
  </ul>

  <div class="motto">
    <p>${marks(t.manifesto.lead + " " + t.manifesto.point)}</p>
    <p class="foot"><span>${esc(t.manifesto.label)}</span><span>${esc(cv.portfolio)} <a href="${contact.web}">${esc(strip(contact.web))}</a></span></p>
  </div>
</main>
</div>
</body></html>`;
}

const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
if (!chrome) {
  console.error("No encuentro Chrome. Indica su ruta con CHROME_PATH=/ruta/a/chrome npm run cv");
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage();
for (const lang of ["es", "en"]) {
  const t = content[lang];
  const doc = html(t, lang);
  if (process.env.CV_HTML) writeFileSync(`${process.env.CV_HTML}/cv-${lang}.html`, doc);
  await page.setContent(doc, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: false });
  writeFileSync(`${root}public/${t.cv.file}`, pdf);
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`public/${t.cv.file}: ${pages} ${pages === 1 ? "página" : "páginas"}, ${Math.round(pdf.length / 1024)} KB`);
}
await browser.close();
