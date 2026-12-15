// Marca "La mesa": la J es la pata izquierda de la M y el tablero va en el color
// de acento, así que cambia con el modo claro/oscuro y con la decoración de temporada.
import { LOGO_VIEWBOX, LOGO_TOP, LOGO_BODY } from "./logoPaths";

export { LOGO_VIEWBOX, LOGO_TOP, LOGO_BODY };

export default function Logo({ className = "" }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <path className="logo__top" d={LOGO_TOP} fill="var(--accent)" />
      <path className="logo__body" d={LOGO_BODY} fill="currentColor" />
    </svg>
  );
}
