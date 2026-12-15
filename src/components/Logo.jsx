// Marca "La mesa": la J es la pata izquierda de la M y el tablero va en el color
// de acento, así que cambia con el modo claro/oscuro y con la decoración de temporada.
export const LOGO_VIEWBOX = "-34 0 174 84";
export const LOGO_TOP = "M34 0L106 0L112.1 15L27.9 15Z";
export const LOGO_BODY =
  "M25.5 21L114.5 21L140 84L111 84L92 37L84 37L84 84L56 84L56 37L48 37L29 84L-34 84L-19.4 48L0.6 48L-6.7 66L7.3 66Z";

export default function Logo({ className = "" }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <path className="logo__top" d={LOGO_TOP} fill="var(--accent)" />
      <path className="logo__body" d={LOGO_BODY} fill="currentColor" />
    </svg>
  );
}
