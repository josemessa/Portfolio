import { useEffect, useRef, useState } from "react";
import { X, Info } from "@phosphor-icons/react";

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
  ShieldCheck: () => import("@phosphor-icons/react/dist/csr/ShieldCheck"),
  ShieldWarning: () => import("@phosphor-icons/react/dist/csr/ShieldWarning"),
  Flask: () => import("@phosphor-icons/react/dist/csr/Flask"),
  Globe: () => import("@phosphor-icons/react/dist/csr/Globe"),
  FloppyDisk: () => import("@phosphor-icons/react/dist/csr/FloppyDisk"),
  Laptop: () => import("@phosphor-icons/react/dist/csr/Laptop"),
  Browser: () => import("@phosphor-icons/react/dist/csr/Browser"),
  Planet: () => import("@phosphor-icons/react/dist/csr/Planet"),
  WifiHigh: () => import("@phosphor-icons/react/dist/csr/WifiHigh"),
  Wheelchair: () => import("@phosphor-icons/react/dist/csr/Wheelchair"),
  Brain: () => import("@phosphor-icons/react/dist/csr/Brain"),
  Rocket: () => import("@phosphor-icons/react/dist/csr/Rocket"),
  HardDrives: () => import("@phosphor-icons/react/dist/csr/HardDrives"),
  LinuxLogo: () => import("@phosphor-icons/react/dist/csr/LinuxLogo"),
  Bug: () => import("@phosphor-icons/react/dist/csr/Bug"),
  LockOpen: () => import("@phosphor-icons/react/dist/csr/LockOpen"),
  Gear: () => import("@phosphor-icons/react/dist/csr/Gear"),
  ShareNetwork: () => import("@phosphor-icons/react/dist/csr/ShareNetwork"),
  Lock: () => import("@phosphor-icons/react/dist/csr/Lock"),
  Terminal: () => import("@phosphor-icons/react/dist/csr/Terminal"),
  Cpu: () => import("@phosphor-icons/react/dist/csr/Cpu"),
  DeviceMobile: () => import("@phosphor-icons/react/dist/csr/DeviceMobile"),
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

// Etiqueta del evento sobre el saludo del hero. Si el evento tiene "info", al pulsarla
// se abre una explicación. La X apaga la decoración; apagada queda solo el icono,
// que la vuelve a encender.
export default function SeasonBadge({ theme, off, toggle, lang, t }) {
  const Icon = useIcon(theme.icon);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  // La explicación se cierra al pulsar fuera o con Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const icon = (cls) =>
    Icon ? <Icon size={16} weight="duotone" className={cls} /> : <span className={`${cls} season-badge__ph`} />;

  if (off) {
    return (
      <button className="season-badge season-badge--off" onClick={toggle} aria-label={t.on} title={t.on}>
        {icon("")}
      </button>
    );
  }

  const info = theme.info?.[lang];

  return (
    <div className="season-badge" ref={box}>
      {info ? (
        <button
          className="season-badge__main"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="season-info"
        >
          {icon("season-badge__icon")}
          <span>{theme.badge[lang]}</span>
          <Info size={14} weight="bold" className="season-badge__more" aria-hidden="true" />
        </button>
      ) : (
        <span className="season-badge__main">
          {icon("season-badge__icon")}
          <span>{theme.badge[lang]}</span>
        </span>
      )}
      <button className="season-badge__close" onClick={toggle} aria-label={t.off} title={t.off}>
        <X size={12} weight="bold" />
      </button>
      {info && (
        <p id="season-info" className="season-badge__info" role="note" hidden={!open}>{info}</p>
      )}
    </div>
  );
}
