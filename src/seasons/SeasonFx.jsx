import { useEffect, useRef } from "react";
import { KINDS } from "./particles";

// Capa de partículas detrás del contenido de UNA sección (se coloca dentro del hero
// y de contacto). Ocupa el ancho de la ventana y el alto de su sección.
// No se pinta con "reducir movimiento" y solo anima mientras la sección está a la vista.
export default function SeasonFx({ fx, theme, place }) {
  const ref = useRef(null);

  useEffect(() => {
    // fx puede ser una capa o una lista de capas (p. ej. nieve + dibujos).
    const layers = (Array.isArray(fx) ? fx : [fx]).filter((l) => l && KINDS[l.kind])
      .map((l) => ({ ...l, place }));
    if (!layers.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const light = theme === "light";
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = 0, last = 0, visible = false;
    const state = layers.map((l) => ({
      l, kind: KINDS[l.kind], colors: (light && l.colorsLight) || l.colors, parts: [],
    }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height || (Math.round(r.width) === w && Math.round(r.height) === h)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width); h = Math.round(r.height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Misma densidad en secciones de distinto alto; menos en móvil.
      const k = (w < 768 ? 0.55 : 1) * Math.min(1, Math.max(0.45, h / window.innerHeight));
      for (const st of state) {
        const n = st.kind.once ? 1 : Math.round(st.l.count * k);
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

    const run = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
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
  }, [fx, theme, place]);

  return <canvas ref={ref} className="season-fx" aria-hidden="true" />;
}
