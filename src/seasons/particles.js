// Partículas temáticas dibujadas en un <canvas>. Cada tipo define:
//   spawn(w, h, first)  crea una partícula (first = reparto inicial por toda la pantalla)
//   step(p, dt, w, h)   la mueve; devuelve false cuando hay que reciclarla
//   draw(ctx, p, fx, light)  la pinta (light = tema claro)
// Velocidades en píxeles por segundo.

import { SHAPES } from "./shapes";

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Base para todo lo que cae balanceándose.
const falling = ({ size, speed, sway = 30, spin = 0 }) => ({
  spawn(w, h, first, colors) {
    return {
      x: rnd(0, w), y: first ? rnd(-h, h) : rnd(-60, -10),
      s: rnd(...size), vy: rnd(...speed), phase: rnd(0, Math.PI * 2),
      sway: rnd(sway * 0.4, sway), rot: rnd(0, Math.PI * 2), vr: rnd(-spin, spin),
      color: pick(colors), t: 0,
    };
  },
  step(p, dt, w, h) {
    p.t += dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    p.dx = Math.sin(p.t * 1.2 + p.phase) * p.sway;
    return p.y < h + 40;
  },
});

// Base para lo que sube desde abajo.
const rising = ({ size, speed, sway = 20, life = [6, 12] }) => ({
  spawn(w, h, first, colors) {
    return {
      x: rnd(0, w), y: first ? rnd(0, h) : h + rnd(10, 60),
      s: rnd(...size), vy: -rnd(...speed), phase: rnd(0, Math.PI * 2), sway: rnd(sway * 0.4, sway),
      color: pick(colors), t: 0, life: rnd(...life),
    };
  },
  step(p, dt) {
    p.t += dt; p.y += p.vy * dt;
    p.dx = Math.sin(p.t * 1.5 + p.phase) * p.sway;
    return p.y > -40 && p.t < p.life;
  },
});

const fadeIn = (p, k = 1) => Math.min(1, p.t * k);

const heartPath = (ctx, s) => {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.4, 0, s * 0.3);
  ctx.fill();
};

export const KINDS = {
  snow: {
    ...falling({ size: [1, 3.2], speed: [18, 55], sway: 25 }),
    draw(ctx, p) {
      ctx.globalAlpha = 0.55 + p.s / 8;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x + p.dx, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    },
  },

  petals: {
    ...falling({ size: [4, 7], speed: [22, 50], sway: 45, spin: 2 }),
    draw(ctx, p) {
      ctx.translate(p.x + p.dx, p.y); ctx.rotate(p.rot);
      ctx.scale(1, Math.abs(Math.cos(p.t * 1.6 + p.phase)) * 0.6 + 0.4);
      ctx.globalAlpha = 0.8; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    },
  },

  leaves: {
    ...falling({ size: [7, 13], speed: [30, 65], sway: 70, spin: 2.5 }),
    draw(ctx, p) {
      const s = p.s;
      ctx.translate(p.x + p.dx, p.y); ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.t * 2 + p.phase) * 0.5 + 0.6);
      ctx.globalAlpha = 0.85; ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
      ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgb(0 0 0 / .25)"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s * 1.3); ctx.stroke();
    },
  },

  confetti: {
    ...falling({ size: [3, 5], speed: [60, 120], sway: 35, spin: 5 }),
    draw(ctx, p) {
      ctx.translate(p.x + p.dx, p.y); ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.t * 5 + p.phase), 1);
      ctx.globalAlpha = 0.9; ctx.fillStyle = p.color;
      ctx.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
    },
  },

  hearts: {
    ...rising({ size: [6, 12], speed: [20, 45], sway: 25, life: [8, 16] }),
    draw(ctx, p) {
      ctx.translate(p.x + p.dx, p.y);
      ctx.globalAlpha = fadeIn(p, 0.8) * 0.7; ctx.fillStyle = p.color;
      heartPath(ctx, p.s);
    },
  },

  embers: {
    ...rising({ size: [1, 2.8], speed: [35, 90], sway: 30, life: [3, 7] }),
    draw(ctx, p) {
      const a = (1 - p.t / p.life) * (0.6 + Math.sin(p.t * 12 + p.phase) * 0.4);
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x + p.dx, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    },
  },

  bubbles: {
    ...rising({ size: [3, 9], speed: [15, 40], sway: 18, life: [10, 20] }),
    draw(ctx, p) {
      ctx.globalAlpha = fadeIn(p, 0.5) * 0.55;
      ctx.strokeStyle = p.color; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x + p.dx, p.y, p.s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x + p.dx - p.s * 0.35, p.y - p.s * 0.35, p.s * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
    },
  },

  glyphs: {
    ...falling({ size: [11, 18], speed: [25, 60], sway: 6 }),
    draw(ctx, p, fx) {
      if (!p.ch) p.ch = pick([...fx.chars]);
      const family = fx.serif ? "Georgia, serif" : fx.mono ? "ui-monospace, monospace" : "system-ui, sans-serif";
      ctx.globalAlpha = fx.alpha ?? 0.5; ctx.fillStyle = p.color;
      ctx.font = `${fx.bold ? "700 " : ""}${Math.round(p.s * (fx.scale || 1))}px ${family}`;
      ctx.fillText(p.ch, p.x + p.dx, p.y);
    },
  },

  // Píxeles que caen a saltos, como en un juego de 8 bits.
  pixels: {
    ...falling({ size: [3, 6], speed: [40, 90], sway: 0 }),
    draw(ctx, p) {
      const g = p.s * 2;
      ctx.globalAlpha = 0.75; ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x / g) * g, Math.round(p.y / g) * g, p.s * 2, p.s * 2);
    },
  },

  // Estrellas fijas que titilan y, de vez en cuando, una estrella fugaz.
  stars: {
    spawn(w, h, first, colors) {
      return { x: rnd(0, w), y: rnd(0, h * 0.7), s: rnd(0.6, 2), phase: rnd(0, 6.28), color: pick(colors), t: 0, life: rnd(20, 40), shoot: Math.random() < 0.04 };
    },
    step(p, dt, w) {
      p.t += dt;
      if (p.shoot) { p.x += 520 * dt; p.y += 180 * dt; return p.x < w + 50 && p.t < 3; }
      return p.t < p.life;
    },
    draw(ctx, p) {
      ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
      if (p.shoot) {
        ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 60, p.y - 21); ctx.stroke();
        return;
      }
      ctx.globalAlpha = 0.35 + (Math.sin(p.t * 2 + p.phase) + 1) * 0.3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    },
  },

  // Murciélagos cruzando la pantalla.
  bats: {
    spawn(w, h, first, colors) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      return {
        x: first ? rnd(0, w) : dir > 0 ? -40 : w + 40, y: rnd(h * 0.05, h * 0.6),
        vx: dir * rnd(60, 130), s: rnd(10, 18), phase: rnd(0, 6.28), color: pick(colors), t: 0,
      };
    },
    step(p, dt, w) {
      p.t += dt; p.x += p.vx * dt; p.dy = Math.sin(p.t * 2 + p.phase) * 14;
      return p.x > -60 && p.x < w + 60;
    },
    draw(ctx, p) {
      const s = p.s, f = Math.sin(p.t * 14 + p.phase); // aleteo
      ctx.translate(p.x, p.y + p.dy);
      ctx.globalAlpha = 0.85; ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 0.5, -s * 0.6 * f, -s, -s * 0.2 * f);
      ctx.quadraticCurveTo(-s * 0.7, s * 0.05, -s * 0.45, s * 0.15);
      ctx.quadraticCurveTo(-s * 0.25, s * 0.05, 0, s * 0.3);
      ctx.quadraticCurveTo(s * 0.25, s * 0.05, s * 0.45, s * 0.15);
      ctx.quadraticCurveTo(s * 0.7, s * 0.05, s, -s * 0.2 * f);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.6 * f, 0, 0);
      ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
    },
  },

  // Fuegos artificiales: count = cohetes a la vez; cada uno estalla en chispas.
  // Texto enorme centrado al fondo (p. ej. el año en Nochevieja). Siempre uno solo
  // (once): no se recicla ni depende de la densidad. Brilla despacio.
  bigtext: {
    once: true,
    spawn() { return { t: 0 }; },
    step(p, dt) { p.t += dt; return true; },
    draw(ctx, p, fx, light) {
      const { width, height } = ctx.canvas.getBoundingClientRect();
      // En el hero de escritorio la foto taparía el centro: se apoya en el borde inferior.
      const bottom = fx.place === "hero" && width >= 768;
      let size = bottom ? Math.min(height * 0.42, width * 0.3) : Math.min(height * 0.62, width * 0.34);
      ctx.font = `800 ${size}px "Geist Variable", system-ui, sans-serif`;
      const wide = ctx.measureText(fx.text).width;
      if (wide > width * 0.92) { size *= (width * 0.92) / wide; ctx.font = `800 ${size}px "Geist Variable", system-ui, sans-serif`; }
      ctx.textAlign = "center";
      if (bottom) { ctx.translate(width / 2, height - size * 0.04); ctx.textBaseline = "alphabetic"; }
      else { ctx.translate(width / 2, height / 2); ctx.textBaseline = "middle"; }
      const [c1, c2] = (light && fx.colorsLight) || fx.colors;
      const g = ctx.createLinearGradient(-size, -size / 2, size, size / 2);
      const shine = (Math.sin(p.t * 0.6) + 1) / 2; // franja de brillo que va y viene
      g.addColorStop(0, c1);
      g.addColorStop(Math.min(0.9, Math.max(0.1, shine)), c2);
      g.addColorStop(1, c1);
      ctx.globalAlpha = Math.min(1, p.t / 1.2) * (light ? 0.22 : 0.16);
      ctx.fillStyle = g;
      ctx.fillText(fx.text, 0, 0);
    },
  },

  fireworks: {
    spawn(w, h, first, colors) {
      return {
        x: rnd(w * 0.1, w * 0.9), y: h + 10, ty: rnd(h * 0.12, h * 0.45),
        color: pick(colors), t: first ? -rnd(0, 2) : -rnd(0.2, 1.5), sparks: null,
      };
    },
    step(p, dt) {
      p.t += dt;
      if (p.t < 0) return true;
      if (!p.sparks) {
        p.y -= 520 * dt;
        if (p.y <= p.ty) {
          const n = 46;
          p.sparks = Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2, v = rnd(60, 170);
            return { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v };
          });
          p.born = p.t;
        }
        return true;
      }
      for (const s of p.sparks) { s.vy += 90 * dt; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt; }
      return p.t - p.born < 1.8;
    },
    draw(ctx, p) {
      if (p.t < 0) return;
      ctx.fillStyle = p.color;
      if (!p.sparks) {
        ctx.globalAlpha = 0.8; ctx.fillRect(p.x - 1, p.y, 2, 8);
        return;
      }
      ctx.globalAlpha = Math.max(0, 1 - (p.t - p.born) / 1.8);
      for (const s of p.sparks) ctx.fillRect(s.x - 1, s.y - 1, 2.2, 2.2);
    },
  },

  // Dibujos (ver shapes.js). fx.shapes = [[nombre, peso], ...]; caen despacio balanceándose
  // (fx.sway = 0 y fx.wobble = 0 para que caigan rectos).
  shapes: {
    spawn(w, h, first, colors, fx) {
      const bag = fx.shapes.flatMap(([name, weight = 1]) => Array(weight).fill(name));
      const [a, b] = fx.size || [24, 40];
      return {
        x: rnd(0, w), y: first ? rnd(-h * 0.2, h) : rnd(-80, -40),
        s: rnd(a, b), vy: rnd(...(fx.speed || [22, 48])), phase: rnd(0, Math.PI * 2),
        sway: fx.sway ?? rnd(15, 40), wobble: fx.wobble ?? rnd(0.2, 0.5), shape: pick(bag), color: colors && pick(colors), t: 0,
      };
    },
    step(p, dt, w, h) {
      p.t += dt; p.y += p.vy * dt;
      p.dx = Math.sin(p.t * 0.9 + p.phase) * p.sway;
      return p.y < h + 60;
    },
    draw(ctx, p, fx, light) {
      ctx.translate(p.x + p.dx, p.y);
      ctx.rotate(Math.sin(p.t * 1.1 + p.phase) * p.wobble);
      ctx.globalAlpha = fx.alpha ?? 0.9;
      SHAPES[p.shape]?.(ctx, p.s, light, p);
    },
  },
};
