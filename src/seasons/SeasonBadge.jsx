import { useEffect, useState } from "react";
import { X } from "@phosphor-icons/react";

// Cada icono se descarga aparte y solo el del tema activo (importarlos todos sumaba ~90 KB).
const ICONS = {
  MaskHappy: () => import("@phosphor-icons/react/dist/csr/MaskHappy"),
  Champagne: () => import("@phosphor-icons/react/dist/csr/Champagne"),
  Heart: () => import("@phosphor-icons/react/dist/csr/Heart"),
  Flag: () => import("@phosphor-icons/react/dist/csr/Flag"),
  FlowerTulip: () => import("@phosphor-icons/react/dist/csr/FlowerTulip"),
  Pi: () => import("@phosphor-icons/react/dist/csr/Pi"),
  BookOpen: () => import("@phosphor-icons/react/dist/csr/BookOpen"),
  GameController: () => import("@phosphor-icons/react/dist/csr/GameController"),
  Rainbow: () => import("@phosphor-icons/react/dist/csr/Rainbow"),
  Code: () => import("@phosphor-icons/react/dist/csr/Code"),
  TreeEvergreen: () => import("@phosphor-icons/react/dist/csr/TreeEvergreen"),
  Fan: () => import("@phosphor-icons/react/dist/csr/Fan"),
  Ghost: () => import("@phosphor-icons/react/dist/csr/Ghost"),
  Flower: () => import("@phosphor-icons/react/dist/csr/Flower"),
  Sun: () => import("@phosphor-icons/react/dist/csr/Sun"),
  Leaf: () => import("@phosphor-icons/react/dist/csr/Leaf"),
  Snowflake: () => import("@phosphor-icons/react/dist/csr/Snowflake"),
  SoccerBall: () => import("@phosphor-icons/react/dist/csr/SoccerBall"),
  Medal: () => import("@phosphor-icons/react/dist/csr/Medal"),
  FilmSlate: () => import("@phosphor-icons/react/dist/csr/FilmSlate"),
  MagnifyingGlass: () => import("@phosphor-icons/react/dist/csr/MagnifyingGlass"),
  Star: () => import("@phosphor-icons/react/dist/csr/Star"),
  GitPullRequest: () => import("@phosphor-icons/react/dist/csr/GitPullRequest"),
};

function useIcon(name) {
  const [Icon, setIcon] = useState(null);
  useEffect(() => {
    let alive = true;
    ICONS[name]?.().then((m) => alive && setIcon(() => m[name]));
    return () => { alive = false; };
  }, [name]);
  return Icon;
}

// Etiqueta del evento sobre el saludo del hero. La X apaga la decoración;
// apagada queda solo el icono, que la vuelve a encender.
export default function SeasonBadge({ theme, off, toggle, lang, t }) {
  const Icon = useIcon(theme.icon);
  const icon = (cls) =>
    Icon ? <Icon size={16} weight="duotone" className={cls} /> : <span className={`${cls} season-badge__ph`} />;

  if (off) {
    return (
      <button className="season-badge season-badge--off" onClick={toggle} aria-label={t.on} title={t.on}>
        {icon("")}
      </button>
    );
  }

  return (
    <p className="season-badge">
      {icon("season-badge__icon")}
      <span>{theme.badge[lang]}</span>
      <button className="season-badge__close" onClick={toggle} aria-label={t.off} title={t.off}>
        <X size={12} weight="bold" />
      </button>
    </p>
  );
}
