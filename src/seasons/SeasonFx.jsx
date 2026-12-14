import { useEffect, useRef } from "react";
import { KINDS } from "./particles";

// Capa de partículas detrás del contenido. No se pinta con "reducir movimiento"
// y se pausa cuando la pestaña no está visible.
export default function SeasonFx({ fx, theme }) {
  const ref = useRef(null);

  useEffect(() => {
    // fx puede ser una capa o una lista de capas (p. ej. nieve + dibujos).
    const layers = (Array.isArray(fx) ? fx : [fx]).filter((l) => l && KINDS[l.kind]);
    if (!layers.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const light = theme === "light";
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = 0, last = performance.now();
    const state = layers.map((l) => ({
      l, kind: KINDS[l.kind], colors: (light && l.colorsLight) || l.colors, parts: [],
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const st of state) {
        const n = Math.round(st.l.count * (w < 768 ? 0.55 : 1));
        st.parts = Array.from({ length: n }, () => st.kind.spawn(w, h, true, st.colors, st.l));
      }
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const { l, kind, colors, parts } of state) {
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          if (!kind.step(p, dt, w, h)) parts[i] = kind.spawn(w, h, false, colors, l);
          ctx.save();
          kind.draw(ctx, p, l, light);
          ctx.restore();
        }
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
