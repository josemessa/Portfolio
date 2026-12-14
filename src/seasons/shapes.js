// Dibujos vectoriales para las partículas "shapes". Cada función pinta centrada en (0,0)
// con tamaño s (≈ alto total). `light` = tema claro: lo blanco lleva contorno para verse.

const TAU = Math.PI * 2;
const OUTLINE = "rgb(60 70 90 / .45)";

function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }

// Relleno blanco que en tema claro lleva contorno.
function paper(ctx, light, fill = "#ffffff") {
  ctx.fillStyle = fill; ctx.fill();
  if (light) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke(); }
}

function star(ctx, r, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * TAU - Math.PI / 2;
    const rr = i % 2 ? r * inner : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
}

export const SHAPES = {
  // Copo de nieve de 6 brazos con ramitas.
  flake(ctx, s, light) {
    const r = s / 2;
    ctx.strokeStyle = light ? "#7aa7d9" : "#e8f4ff";
    ctx.lineWidth = Math.max(1.2, s * 0.07); ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.rotate((i / 6) * TAU);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.25, -r * 0.78);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.78);
      ctx.moveTo(0, -r * 0.28); ctx.lineTo(-r * 0.16, -r * 0.42);
      ctx.moveTo(0, -r * 0.28); ctx.lineTo(r * 0.16, -r * 0.42);
      ctx.stroke(); ctx.restore();
    }
  },

  // Cristal de hielo: hexágono con estrella interior.
  crystal(ctx, s, light) {
    const r = s / 2;
    ctx.strokeStyle = light ? "#5b93cf" : "#bfe3ff";
    ctx.fillStyle = light ? "rgb(91 147 207 / .12)" : "rgb(191 227 255 / .12)";
    ctx.lineWidth = Math.max(1, s * 0.06); ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 3; i++) { const a = (i / 6) * TAU; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); }
    ctx.stroke();
  },

  // Carámbano.
  icicle(ctx, s, light) {
    const w = s * 0.32;
    const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
    g.addColorStop(0, light ? "#8fb8e6" : "#e8f6ff"); g.addColorStop(1, light ? "rgb(143 184 230 / .2)" : "rgb(190 225 255 / .15)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-w / 2, -s / 2); ctx.lineTo(w / 2, -s / 2); ctx.lineTo(w * 0.1, s * 0.15);
    ctx.lineTo(0, s / 2); ctx.lineTo(-w * 0.15, s * 0.1); ctx.closePath(); ctx.fill();
  },

  // Bastón de caramelo con rayas.
  cane(ctx, s, light) {
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(s * 0.12, s / 2);
      ctx.lineTo(s * 0.12, -s * 0.18);
      ctx.arc(-s * 0.08, -s * 0.18, s * 0.2, 0, Math.PI, true);
      ctx.lineTo(-s * 0.28, -s * 0.06);
    };
    ctx.lineCap = "round";
    if (light) { ctx.lineWidth = s * 0.15 + 2; path(); ctx.strokeStyle = OUTLINE; ctx.stroke(); }
    ctx.lineWidth = s * 0.15;
    path(); ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.setLineDash([s * 0.1, s * 0.1]); ctx.lineCap = "butt";
    path(); ctx.strokeStyle = "#e63946"; ctx.stroke();
    ctx.setLineDash([]);
  },

  // Gorro de Papá Noel.
  hat(ctx, s, light) {
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.35, s * 0.15, -s * 0.38);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.36, s * 0.42, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.2, s * 0.32, s * 0.25);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-s * 0.48, s * 0.17, s * 0.88, s * 0.2, s * 0.1); paper(ctx, light);
    circle(ctx, s * 0.42, -s * 0.05, s * 0.11); paper(ctx, light);
  },

  // Arbolito con estrella.
  tree(ctx, s) {
    ctx.fillStyle = "#7a4a2a"; ctx.fillRect(-s * 0.07, s * 0.3, s * 0.14, s * 0.18);
    ctx.fillStyle = "#2e9e5b";
    for (const [y, w] of [[-0.18, 0.28], [0.05, 0.36], [0.3, 0.44]]) {
      ctx.beginPath(); ctx.moveTo(0, (y - 0.3) * s); ctx.lineTo(w * s, y * s); ctx.lineTo(-w * s, y * s); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#ffd23f"; circle(ctx, -s * 0.12, s * 0.15, s * 0.04); ctx.fill();
    ctx.fillStyle = "#e63946"; circle(ctx, s * 0.14, s * 0.0, s * 0.04); ctx.fill();
    ctx.save(); ctx.translate(0, -s * 0.47); ctx.fillStyle = "#ffd23f"; star(ctx, s * 0.11); ctx.fill(); ctx.restore();
  },

  // Regalo.
  gift(ctx, s) {
    const h = s * 0.7;
    ctx.fillStyle = "#e63946"; ctx.fillRect(-h / 2, -h / 2 + s * 0.1, h, h);
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(-h * 0.08, -h / 2 + s * 0.1, h * 0.16, h);
    ctx.fillRect(-h / 2, -h * 0.08 + s * 0.1, h, h * 0.16);
    ctx.beginPath(); ctx.ellipse(-s * 0.1, -h / 2 + s * 0.04, s * 0.1, s * 0.06, -0.5, 0, TAU);
    ctx.ellipse(s * 0.1, -h / 2 + s * 0.04, s * 0.1, s * 0.06, 0.5, 0, TAU); ctx.fill();
  },

  // Estrella dorada.
  star(ctx, s) { ctx.fillStyle = "#ffd23f"; star(ctx, s / 2); ctx.fill(); },

  // Calabaza con cara.
  pumpkin(ctx, s) {
    ctx.fillStyle = "#ff7a1a";
    for (const [x, w] of [[-0.18, 0.24], [0.18, 0.24], [0, 0.26]]) {
      ctx.beginPath(); ctx.ellipse(x * s, s * 0.05, w * s, s * 0.36, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "#3a6b2a"; ctx.fillRect(-s * 0.04, -s * 0.42, s * 0.08, s * 0.14);
    ctx.fillStyle = "#3a1d00";
    for (const x of [-0.14, 0.14]) { ctx.beginPath(); ctx.moveTo(x * s - s * 0.07, -s * 0.02); ctx.lineTo(x * s + s * 0.07, -s * 0.02); ctx.lineTo(x * s, -s * 0.13); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.12); ctx.quadraticCurveTo(0, s * 0.3, s * 0.2, s * 0.12);
    ctx.quadraticCurveTo(0, s * 0.2, -s * 0.2, s * 0.12); ctx.fill();
  },

  // Fantasma.
  ghost(ctx, s, light) {
    const w = s * 0.36;
    ctx.beginPath();
    ctx.moveTo(-w, s * 0.4);
    ctx.lineTo(-w, -s * 0.1);
    ctx.arc(0, -s * 0.1, w, Math.PI, 0);
    ctx.lineTo(w, s * 0.4);
    for (let i = 0; i < 4; i++) {
      const x0 = w - (i * 2 * w) / 4, x1 = x0 - w / 4, x2 = x0 - w / 2;
      ctx.quadraticCurveTo(x1, s * (i % 2 ? 0.48 : 0.3), x2, s * 0.4);
    }
    ctx.closePath();
    paper(ctx, light, light ? "#ffffff" : "rgb(240 240 255 / .9)");
    ctx.fillStyle = "#1a1a1f";
    ctx.beginPath(); ctx.ellipse(-w * 0.35, -s * 0.1, s * 0.05, s * 0.08, 0, 0, TAU);
    ctx.ellipse(w * 0.35, -s * 0.1, s * 0.05, s * 0.08, 0, 0, TAU); ctx.fill();
  },

  // Castaña (los castañeros del otoño malagueño).
  chestnut(ctx, s) {
    ctx.fillStyle = "#7a3e1d";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.05, s * 0.3, s * 0.25);
    ctx.lineTo(-s * 0.3, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.42, -s * 0.05, 0, -s * 0.4); ctx.fill();
    ctx.fillStyle = "#d9b48a"; ctx.beginPath(); ctx.ellipse(0, s * 0.27, s * 0.3, s * 0.1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgb(255 255 255 / .25)"; ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 0.08, s * 0.05, s * 0.14, 0.4, 0, TAU); ctx.fill();
  },

  // Hoja de arce.
  maple(ctx, s) {
    ctx.fillStyle = "#e0601a";
    ctx.save(); ctx.scale(s / 20, s / 20);
    ctx.beginPath();
    const pts = [[0, -10], [2, -5], [6, -7], [5, -2], [10, -3], [7, 1], [9, 3], [3, 3], [1, 8], [0, 6], [-1, 8], [-3, 3], [-9, 3], [-7, 1], [-10, -3], [-5, -2], [-6, -7], [-2, -5]];
    pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a3a0f"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 11); ctx.stroke();
    ctx.restore();
  },

  // Sol.
  sun(ctx, s) {
    ctx.strokeStyle = ctx.fillStyle = "#ffc53d"; ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.32, Math.sin(a) * s * 0.32); ctx.lineTo(Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.48); ctx.stroke();
    }
    circle(ctx, 0, 0, s * 0.24); ctx.fill();
  },

  // Sardina (de espeto, claro).
  sardine(ctx, s) {
    const g = ctx.createLinearGradient(0, -s * 0.15, 0, s * 0.15);
    g.addColorStop(0, "#5a7fa8"); g.addColorStop(0.5, "#c9d8e8"); g.addColorStop(1, "#eef3f8");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(-s * 0.05, 0, s * 0.38, s * 0.12, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.5, -s * 0.14); ctx.lineTo(s * 0.5, s * 0.14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1a1a1f"; circle(ctx, -s * 0.32, -s * 0.02, s * 0.025); ctx.fill();
  },

  // Pelota de playa.
  ball(ctx, s) {
    const r = s * 0.42, cols = ["#ff4f6d", "#ffffff", "#2ec4f1", "#ffffff", "#ffd23f", "#ffffff"];
    cols.forEach((c, i) => {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU); ctx.closePath();
      ctx.fillStyle = c; ctx.fill();
    });
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.8; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.fillStyle = "#ffffff"; circle(ctx, 0, 0, r * 0.15); ctx.fill();
  },

  // Flor de cinco pétalos.
  flower(ctx, s, light, p) {
    const c = p.color || "#ff9bb8";
    ctx.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22, s * 0.2, s * 0.14, a, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "#ffd23f"; circle(ctx, 0, 0, s * 0.12); ctx.fill();
  },

  // Mariposa (aletea con p.t).
  butterfly(ctx, s, light, p) {
    const f = 0.35 + Math.abs(Math.sin(p.t * 9 + p.phase)) * 0.65;
    ctx.save(); ctx.scale(f, 1);
    ctx.fillStyle = p.color || "#ffb347";
    ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.12, s * 0.2, s * 0.16, -0.5, 0, TAU);
    ctx.ellipse(s * 0.2, -s * 0.12, s * 0.2, s * 0.16, 0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.15, s * 0.14, s * 0.13, s * 0.1, 0.5, 0, TAU);
    ctx.ellipse(s * 0.15, s * 0.14, s * 0.13, s * 0.1, -0.5, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#2a2a2f"; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.04, s * 0.26, 0, 0, TAU); ctx.fill();
  },

  // Monigote de papel del día de los Inocentes.
  doll(ctx, s, light) {
    ctx.beginPath();
    circle(ctx, 0, -s * 0.32, s * 0.13);
    paper(ctx, light);
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.2); ctx.lineTo(s * 0.08, -s * 0.2);
    ctx.lineTo(s * 0.4, -s * 0.12); ctx.lineTo(s * 0.4, -s * 0.02); ctx.lineTo(s * 0.12, -s * 0.06);
    ctx.lineTo(s * 0.14, s * 0.12); ctx.lineTo(s * 0.26, s * 0.46); ctx.lineTo(s * 0.14, s * 0.48); ctx.lineTo(0, s * 0.2);
    ctx.lineTo(-s * 0.14, s * 0.48); ctx.lineTo(-s * 0.26, s * 0.46); ctx.lineTo(-s * 0.14, s * 0.12);
    ctx.lineTo(-s * 0.12, -s * 0.06); ctx.lineTo(-s * 0.4, -s * 0.02); ctx.lineTo(-s * 0.4, -s * 0.12); ctx.closePath();
    paper(ctx, light, light ? "#ffffff" : "#f2f2f2");
    ctx.fillStyle = "#1a1a1f";
    circle(ctx, -s * 0.045, -s * 0.34, s * 0.018); ctx.fill();
    circle(ctx, s * 0.045, -s * 0.34, s * 0.018); ctx.fill();
  },

  // Antifaz de carnaval.
  mask(ctx, s, light, p) {
    ctx.fillStyle = p.color || "#b06bff";
    ctx.beginPath();
    ctx.moveTo(-s * 0.48, -s * 0.1);
    ctx.quadraticCurveTo(-s * 0.25, -s * 0.3, 0, -s * 0.08);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.3, s * 0.48, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.45, s * 0.25, s * 0.12, s * 0.15);
    ctx.quadraticCurveTo(0, s * 0.05, -s * 0.12, s * 0.15);
    ctx.quadraticCurveTo(-s * 0.45, s * 0.25, -s * 0.48, -s * 0.1);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.ellipse(-s * 0.22, -s * 0.03, s * 0.1, s * 0.06, 0.2, 0, TAU);
    ctx.ellipse(s * 0.22, -s * 0.03, s * 0.1, s * 0.06, -0.2, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  },

  // Uva (las doce de Nochevieja).
  grapes(ctx, s) {
    ctx.fillStyle = "#8fc93a";
    const r = s * 0.1;
    [[0, -0.2], [-0.12, -0.2], [0.12, -0.2], [-0.06, -0.04], [0.06, -0.04], [-0.17, -0.04], [0.17, -0.04], [0, 0.12], [-0.11, 0.12], [0.11, 0.12], [-0.05, 0.27], [0.05, 0.27]]
      .forEach(([x, y]) => { circle(ctx, x * s * 1.2, y * s * 1.2, r); ctx.fill(); });
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(s * 0.06, -s * 0.48); ctx.stroke();
  },

  // Farolillo de feria.
  lantern(ctx, s, light, p) {
    ctx.fillStyle = p.color || "#ff4f6d";
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.38, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgb(0 0 0 / .18)"; ctx.lineWidth = 1;
    for (const y of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.ellipse(0, y * s, s * 0.3 * Math.cos(y * 2.4), s * 0.04, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = "#2a2a2f"; ctx.fillRect(-s * 0.12, -s * 0.46, s * 0.24, s * 0.08); ctx.fillRect(-s * 0.12, s * 0.38, s * 0.24, s * 0.08);
  },

  // Abanico.
  fan(ctx, s, light, p) {
    const r = s * 0.5;
    ctx.fillStyle = p.color || "#ff4f6d";
    ctx.beginPath(); ctx.moveTo(0, r * 0.4); ctx.arc(0, r * 0.4, r, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgb(0 0 0 / .25)"; ctx.lineWidth = 1;
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * 1.15 + (i / 6) * Math.PI * 0.7;
      ctx.beginPath(); ctx.moveTo(0, r * 0.4); ctx.lineTo(Math.cos(a) * r, r * 0.4 + Math.sin(a) * r); ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) { const a = Math.PI * 1.22 + i * 0.14; circle(ctx, Math.cos(a) * r * 0.75, r * 0.4 + Math.sin(a) * r * 0.75, s * 0.035); ctx.fill(); }
  },

  // Corazón.
  heart(ctx, s, light, p) {
    ctx.fillStyle = p.color || "#ff5c8a";
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.05, -s * 0.3, -s * 0.55, 0, -s * 0.2);
    ctx.bezierCurveTo(s * 0.3, -s * 0.55, s * 0.6, -s * 0.05, 0, s * 0.35);
    ctx.fill();
  },

  // Moneda de 8 bits.
  coin(ctx, s) {
    const u = s / 8;
    ctx.fillStyle = "#ffd23f";
    [[2, 0, 4, 1], [1, 1, 6, 1], [0, 2, 8, 4], [1, 6, 6, 1], [2, 7, 4, 1]].forEach(([x, y, w, h]) => ctx.fillRect((x - 4) * u, (y - 4) * u, w * u, h * u));
    ctx.fillStyle = "#c99a12"; ctx.fillRect(-0.5 * u, -2 * u, u, 4 * u);
  },

  // Corazón pixelado.
  pixelheart(ctx, s) {
    const u = s / 7;
    ctx.fillStyle = "#ff4f6d";
    ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((row, y) =>
      [...row].forEach((c, x) => c === "1" && ctx.fillRect((x - 3.5) * u, (y - 3) * u, u, u)));
  },

  // Balón de fútbol clásico.
  football(ctx, s, light) {
    const r = s * 0.45;
    circle(ctx, 0, 0, r); ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.strokeStyle = light ? OUTLINE : "rgb(0 0 0 / .35)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#1a1a1f";
    const pent = (cx, cy, rr, rot) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = rot + (i / 5) * TAU; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    };
    pent(0, 0, r * 0.34, -Math.PI / 2);
    ctx.save(); circle(ctx, 0, 0, r); ctx.clip();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * TAU + Math.PI / 5; pent(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3, a + Math.PI / 2); }
    ctx.restore();
  },

  // Copa de campeones.
  trophy(ctx, s) {
    ctx.fillStyle = "#f5c542"; ctx.strokeStyle = "#f5c542"; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.38); ctx.lineTo(s * 0.28, -s * 0.38);
    ctx.quadraticCurveTo(s * 0.28, s * 0.05, 0, s * 0.1); ctx.quadraticCurveTo(-s * 0.28, s * 0.05, -s * 0.28, -s * 0.38); ctx.fill();
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.2, s * 0.12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.2, s * 0.12, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(-s * 0.05, s * 0.08, s * 0.1, s * 0.2);
    ctx.fillStyle = "#c99a12"; ctx.fillRect(-s * 0.22, s * 0.28, s * 0.44, s * 0.12);
  },

  // Medalla (oro, plata o bronce según p.color).
  medal(ctx, s, light, p) {
    ctx.fillStyle = "#2f74e8"; ctx.beginPath(); ctx.moveTo(-s * 0.22, -s * 0.5); ctx.lineTo(-s * 0.06, -s * 0.5); ctx.lineTo(s * 0.06, -s * 0.05); ctx.lineTo(-s * 0.08, -s * 0.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.5); ctx.lineTo(s * 0.06, -s * 0.5); ctx.lineTo(-s * 0.06, -s * 0.05); ctx.lineTo(s * 0.08, -s * 0.05); ctx.closePath(); ctx.fill();
    const c = p.color || "#f5c542";
    circle(ctx, 0, s * 0.18, s * 0.26); ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = "rgb(0 0 0 / .2)"; ctx.lineWidth = s * 0.04; circle(ctx, 0, s * 0.18, s * 0.18); ctx.stroke();
    ctx.save(); ctx.translate(0, s * 0.18); ctx.fillStyle = "rgb(255 255 255 / .55)"; star(ctx, s * 0.1); ctx.fill(); ctx.restore();
  },

  // Lupa de detective.
  magnifier(ctx, s, light) {
    ctx.strokeStyle = "#7a4a2a"; ctx.lineCap = "round"; ctx.lineWidth = s * 0.12;
    ctx.beginPath(); ctx.moveTo(s * 0.12, s * 0.12); ctx.lineTo(s * 0.42, s * 0.42); ctx.stroke();
    circle(ctx, -s * 0.1, -s * 0.1, s * 0.27);
    ctx.fillStyle = light ? "rgb(120 170 220 / .25)" : "rgb(190 225 255 / .18)"; ctx.fill();
    ctx.strokeStyle = light ? "#5a5a66" : "#c9c9d1"; ctx.lineWidth = s * 0.07; ctx.stroke();
    ctx.strokeStyle = "rgb(255 255 255 / .6)"; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.1, s * 0.17, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  },

  // Sombrero de detective (fedora).
  fedora(ctx, s, light) {
    ctx.fillStyle = light ? "#3a3a44" : "#8a8a96";
    ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.5, s * 0.12, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.16);
    ctx.quadraticCurveTo(-s * 0.32, -s * 0.3, -s * 0.05, -s * 0.24);
    ctx.quadraticCurveTo(0, -s * 0.16, s * 0.05, -s * 0.24);
    ctx.quadraticCurveTo(s * 0.32, -s * 0.3, s * 0.3, s * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1a1a1f"; ctx.fillRect(-s * 0.3, s * 0.02, s * 0.6, s * 0.09);
  },

  // Claqueta de cine.
  clapper(ctx, s, light) {
    const w = s * 0.8, h = s * 0.5;
    ctx.fillStyle = light ? "#2a2a30" : "#3a3a44"; ctx.fillRect(-w / 2, -h * 0.25, w, h);
    ctx.save(); ctx.translate(-w / 2, -h * 0.25); ctx.rotate(-0.25);
    ctx.fillStyle = "#f2f2f2"; ctx.fillRect(0, -h * 0.3, w, h * 0.3);
    ctx.fillStyle = "#1a1a1f";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * w / 4 + w * 0.05, -h * 0.3); ctx.lineTo(i * w / 4 + w * 0.15, -h * 0.3); ctx.lineTo(i * w / 4 + w * 0.08, 0); ctx.lineTo(i * w / 4 - w * 0.02, 0); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = "rgb(255 255 255 / .5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-w * 0.4, h * 0.05); ctx.lineTo(w * 0.4, h * 0.05); ctx.moveTo(-w * 0.4, h * 0.2); ctx.lineTo(w * 0.1, h * 0.2); ctx.stroke();
  },

  // Mando de consola genérico.
  gamepad(ctx, s, light, p) {
    ctx.fillStyle = p.color || "#3a3a44";
    ctx.beginPath(); ctx.roundRect(-s * 0.45, -s * 0.18, s * 0.9, s * 0.36, s * 0.18); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.3, s * 0.15, s * 0.13, s * 0.18, 0.4, 0, TAU); ctx.ellipse(s * 0.3, s * 0.15, s * 0.13, s * 0.18, -0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-s * 0.32, -s * 0.035, s * 0.16, s * 0.07); ctx.fillRect(-s * 0.275, -s * 0.08, s * 0.07, s * 0.16);
    ctx.fillStyle = "#ff4f6d"; circle(ctx, s * 0.24, -s * 0.04, s * 0.045); ctx.fill();
    ctx.fillStyle = "#4fc3f7"; circle(ctx, s * 0.33, s * 0.04, s * 0.045); ctx.fill();
  },

  // Pieza de bloques que cae (las siete de cuatro cuadros). La pieza y el giro
  // (en cuartos de vuelta) salen de p.phase, así cada partícula mantiene la suya.
  block(ctx, s, light, p) {
    const pieces = [
      [[0, 0], [1, 0], [2, 0], [3, 0]], // I
      [[0, 0], [1, 0], [0, 1], [1, 1]], // O
      [[0, 0], [1, 0], [2, 0], [1, 1]], // T
      [[1, 0], [2, 0], [0, 1], [1, 1]], // S
      [[0, 0], [1, 0], [1, 1], [2, 1]], // Z
      [[0, 0], [0, 1], [1, 1], [2, 1]], // J
      [[2, 0], [0, 1], [1, 1], [2, 1]], // L
    ];
    const k = Math.floor((p.phase / TAU) * 28);
    const cells = pieces[k % 7];
    const u = s / 3;
    const cx = (Math.max(...cells.map((c) => c[0])) + 1) / 2, cy = (Math.max(...cells.map((c) => c[1])) + 1) / 2;
    ctx.rotate((Math.floor(k / 7) % 4) * (Math.PI / 2));
    for (const [x, y] of cells) {
      const px = (x - cx) * u, py = (y - cy) * u;
      ctx.fillStyle = p.color || "#4fc3f7"; ctx.fillRect(px, py, u, u);
      // Bisel: luz arriba a la izquierda, sombra abajo a la derecha.
      ctx.fillStyle = "rgb(255 255 255 / .35)"; ctx.fillRect(px, py, u, u * 0.16); ctx.fillRect(px, py, u * 0.16, u);
      ctx.fillStyle = "rgb(0 0 0 / .25)"; ctx.fillRect(px, py + u * 0.84, u, u * 0.16); ctx.fillRect(px + u * 0.84, py, u * 0.16, u);
    }
  },
};
