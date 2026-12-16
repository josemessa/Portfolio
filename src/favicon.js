import { LOGO_BODY, LOGO_TOP } from "./components/Logo";

// El favicon es un SVG estático, así que no ve las variables CSS. Lo regeneramos con
// el acento y el color de texto actuales cada vez que cambia el tema o la temporada.
// En móvil no existe (lo quita index.html), y entonces no se toca nada.
const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]');

function paint() {
  if (!link) return;
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue("--accent").trim() || "#C98A12";
  const text = css.getPropertyValue("--text").trim() || "#141414";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -45 174 174">` +
    `<path d="${LOGO_TOP}" fill="${accent}"/><path d="${LOGO_BODY}" fill="${text}"/></svg>`;
  const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  if (link.getAttribute("href") !== href) link.setAttribute("href", href);
}

export function startFavicon() {
  paint();
  new MutationObserver(() => requestAnimationFrame(paint)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme", "data-season"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => requestAnimationFrame(paint));
}
