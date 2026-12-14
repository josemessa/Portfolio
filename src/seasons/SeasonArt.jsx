import { useEffect, useRef } from "react";
import { SHAPES } from "./shapes";

// Dos o tres dibujos grandes del tema activo, detrás del contenido de UNA sección
// (se coloca dentro del hero y de contacto). Ocupa el ancho de la ventana y el alto
// de su sección. Entran con un pequeño rebote y luego flotan muy despacio.
// Con "reducir movimiento" se pintan quietos.

// Huecos donde van los dibujos: x/y en fracción del lienzo, k = tamaño relativo, r = giro.
// Están en los márgenes para no tapar el texto; algunos se salen a propósito por el borde.
const SLOTS = {
  hero: [
    { x: 0.04, y: 0.92, k: 0.9, r: -0.22 },
    { x: 0.935, y: 0.16, k: 0.75, r: 0.18 },
    { x: 0.5, y: 0.9, k: 0.45, r: 0.12 },
  ],
  contact: [
    { x: 0.955, y: 0.68, k: 1, r: 0.2 },
    { x: 0.045, y: 0.24, k: 0.8, r: -0.2 },
    { x: 0.6, y: 0.1, k: 0.42, r: -0.12 },
  ],
  // En móvil el contenido ocupa todo el ancho: solo dos, en esquinas opuestas.
  mobile: [
    { x: 0.95, y: 0.44, k: 0.6, r: 0.18 },
    { x: 0.08, y: 0.96, k: 0.85, r: -0.2 },
  ],
};

const FONTS = {
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  serif: "Georgia, 'Times New Roman', serif",
};

// Rebote suave al entrar (0 → 1, pasándose un poco).
const backOut = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

function drawItem(ctx, item, s, light, p) {
  if (typeof item === "string") return SHAPES[item]?.(ctx, s, light, p);
  if (Array.isArray(item)) return SHAPES[item[0]]?.(ctx, s, light, { ...p, color: item[1] });
  // Texto: se ajusta para que no pase de ~1,3 veces el tamaño del hueco.
  const font = FONTS[item.font] || FONTS.serif;
  let size = s * 0.9;
  ctx.font = `700 ${size}px ${font}`;
  const wide = ctx.measureText(item.text).width;
  if (wide > s * 1.3) { size *= (s * 1.3) / wide; ctx.font = `700 ${size}px ${font}`; }
  ctx.fillStyle = item.color[light ? 1 : 0];
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(item.text, 0, 0);
}

export default function SeasonArt({ art, theme, place }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!art?.length) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = theme === "light";
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = 0, visible = false, slots = [], base = 0;
    let start = 0; // la entrada se anima la primera vez que la sección se ve
    const phases = art.map((_, i) => i * 2.1 + 0.7);

    const draw = (now) => {
      const t = still ? 99 : start ? (now - start) / 1000 : 0;
      ctx.clearRect(0, 0, w, h);
      slots.forEach((slot, i) => {
        const item = art[i % art.length];
        const enter = Math.min(1, Math.max(0, (t - 0.15 - i * 0.18) / 0.9));
        if (!enter) return;
        const s = base * slot.k;
        const ph = phases[i];
        ctx.save();
        ctx.globalAlpha = (light ? 0.95 : 0.88) * Math.min(1, enter * 2);
        // Los textos no se cortan por el borde (un "{ }" a medias no se entiende).
        let x = slot.x * w;
        if (typeof item === "object" && !Array.isArray(item)) {
          const half = Math.min(s * 0.65, w / 2) + 12;
          x = Math.min(w - half, Math.max(half, x));
        }
        ctx.translate(x, slot.y * h + Math.sin(t * 0.8 + ph) * s * 0.04);
        ctx.rotate(slot.r + Math.sin(t * 0.5 + ph) * 0.07);
        const k = backOut(enter);
        ctx.scale(k, k);
        drawItem(ctx, item, s, light, { t: t * 0.25, phase: ph });
        ctx.restore();
      });
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height || (Math.round(r.width) === w && Math.round(r.height) === h)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width); h = Math.round(r.height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mobile = w < 768;
      slots = SLOTS[mobile ? "mobile" : place] || SLOTS.hero;
      base = mobile ? w * 0.36 : Math.min(320, Math.max(150, Math.min(h * 0.34, w * 0.2)));
      draw(performance.now());
    };

    const frame = (now) => { draw(now); raf = requestAnimationFrame(frame); };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !start) start = performance.now();
      run();
    });
    const ro = new ResizeObserver(resize);
    resize();
    io.observe(canvas);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", run);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
      ctx.clearRect(0, 0, w, h);
    };
  }, [art, theme, place]);

  return <canvas ref={ref} className="season-fx" aria-hidden="true" />;
}
