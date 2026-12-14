import { useEffect, useRef } from "react";
import { KINDS } from "./particles";

// Capa de partículas detrás del contenido. No se pinta con "reducir movimiento"
// y se pausa cuando la pestaña no está visible.
export default function SeasonFx({ fx, theme }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!fx || !KINDS[fx.kind]) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const kind = KINDS[fx.kind];
    const colors = (theme === "light" && fx.colorsLight) || fx.colors;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = 0, last = performance.now(), parts = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(fx.count * (w < 768 ? 0.55 : 1));
      parts = Array.from({ length: n }, () => kind.spawn(w, h, true, colors));
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!kind.step(p, dt, w, h)) parts[i] = kind.spawn(w, h, false, colors);
        ctx.save();
        kind.draw(ctx, p, fx);
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      ctx.clearRect(0, 0, w, h);
    };
  }, [fx, theme]);

  return <canvas ref={ref} className="season-fx" aria-hidden="true" />;
}
