// The room itself: one clockmaker's workshop in a single frame, painted
// fresh on canvas every frame — moonlit window, bookshelf, four pocket
// watches that hide the safe code in plain sight, a regulator clock, the
// desk with its keypad safe, the three-ring cabinet and the iron door.
// Everything is vector drawing; there are no image files to load.

export const W = 1280, H = 720;
export const LAYOUT = {
  window:   { x: 56,   y: 84,  w: 176, h: 300 },
  shelf:    { x: 262,  y: 108, w: 168, h: 356 },
  watches:  { x: 452,  y: 96,  w: 368, h: 118 },
  vent:     { x: 486,  y: 252, w: 104, h: 76 },
  painting: { x: 820,  y: 80,  w: 196, h: 146 },
  cabinet:  { x: 828,  y: 262, w: 180, h: 292 },
  desk:     { x: 404,  y: 404, w: 392, h: 156 },
  drawer:   { x: 422,  y: 430, w: 154, h: 54 },
  safe:     { x: 640,  y: 420, w: 136, h: 124 },
  bench:    { x: 52,   y: 448, w: 324, h: 112 },
  toolbox:  { x: 92,   y: 404, w: 128, h: 50 },
  door:     { x: 1044, y: 92,  w: 184, h: 468 },
  clock:    { x: 624,  y: 228, w: 92,  h: 164 },
  lamp:     { x: 420,  y: 316, w: 76,  h: 92 },
  cat:      { x: 842,  y: 562, w: 160, h: 56 },
};

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function shadow(c, x, y, w, h, a = 0.35) {
  c.save(); c.fillStyle = `rgba(0,0,0,${a})`;
  c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); c.fill(); c.restore();
}
function wood(c, x, y, w, h, base, dark, light) {
  c.fillStyle = grad(c, x, y, x, y + h, [[0, light], [0.5, base], [1, dark]]);
  c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 1.4;
  for (let i = 0; i < h / 9; i++) {
    const yy = y + 5 + i * 9 + Math.sin(i * 7.3 + x) * 2;
    c.beginPath(); c.moveTo(x, yy);
    c.bezierCurveTo(x + w * 0.3, yy + 3, x + w * 0.7, yy - 3, x + w, yy + 1);
    c.stroke();
  }
  c.restore();
}
// Deterministic pseudo-random from a seed, so books and stars never swim.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function drawWalls(c, t, lampOn) {
  // Wallpaper: deep teal-green with a faint diamond damask.
  c.fillStyle = grad(c, 0, 48, 0, 560, [[0, '#2c4038'], [0.6, '#243830'], [1, '#1b2b26']]);
  c.fillRect(0, 48, W, 512);
  c.save(); c.beginPath(); c.rect(0, 48, W, 400); c.clip();
  c.strokeStyle = 'rgba(214,178,106,0.07)'; c.lineWidth = 1.2;
  for (let x = -60; x < W + 60; x += 56) for (let y = 48; y < 460; y += 56) {
    c.beginPath();
    c.moveTo(x + 28, y); c.lineTo(x + 56, y + 28); c.lineTo(x + 28, y + 56); c.lineTo(x, y + 28);
    c.closePath(); c.stroke();
    c.fillStyle = 'rgba(214,178,106,0.05)';
    c.beginPath(); c.arc(x + 28, y + 28, 3, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // Wainscot + chair rail.
  wood(c, 0, 448, W, 112, '#4a3220', '#33220f', '#5d4028');
  c.fillStyle = '#6b4a2c'; c.fillRect(0, 442, W, 8);
  c.fillStyle = 'rgba(255,220,160,0.14)'; c.fillRect(0, 442, W, 2);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let x = 24; x < W; x += 128) { rr(c, x, 466, 104, 78, 4); c.stroke(); }
  // Floorboards in perspective.
  c.fillStyle = grad(c, 0, 560, 0, 720, [[0, '#5a3d24'], [1, '#3a2614']]);
  c.fillRect(0, 560, W, 160);
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    c.beginPath(); c.moveTo(i * 98 - 60, 720); c.lineTo(640 + (i - 7) * 74, 560); c.stroke();
  }
  for (const y of [578, 604, 640, 688]) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  }
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 556, W, 6);
  // Rug: layered borders and a medallion, mostly under the desk.
  shadow(c, 640, 608, 360, 46, 0.4);
  const rug = (rx, ry, col) => { c.fillStyle = col; c.beginPath();
    c.ellipse(640, 602, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  rug(352, 44, '#5e2230'); rug(330, 38, '#7c2d3e'); rug(292, 31, '#4a1a28');
  rug(210, 22, '#6d2738'); rug(96, 12, '#8a6a3a');
  c.fillStyle = 'rgba(232,196,130,0.8)';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    c.beginPath(); c.arc(640 + Math.cos(a) * 310, 602 + Math.sin(a) * 34, 3, 0, Math.PI * 2); c.fill();
  }
  // Moonlight pool from the window, and the lamp's warm counter-glow.
  c.save(); c.globalCompositeOperation = 'lighter';
  let g = c.createRadialGradient(150, 240, 30, 320, 560, 520);
  g.addColorStop(0, 'rgba(140,175,230,0.20)'); g.addColorStop(1, 'rgba(140,175,230,0)');
  c.fillStyle = g; c.fillRect(0, 48, 900, 620);
  if (lampOn) {
    const flick = 0.92 + Math.sin(t * 11) * 0.03 + Math.sin(t * 23.7) * 0.03;
    g = c.createRadialGradient(458, 356, 8, 458, 356, 330 * flick);
    g.addColorStop(0, 'rgba(255,196,110,0.34)'); g.addColorStop(1, 'rgba(255,196,110,0)');
    c.fillStyle = g; c.fillRect(80, 40, 820, 620);
  }
  c.restore();
}

function drawWindow(c, t) {
  const { x, y, w, h } = LAYOUT.window;
  shadow(c, x + w / 2, y + h + 14, w * 0.62, 12, 0.45);
  // Arched frame.
  const arch = (inset) => { c.beginPath();
    c.moveTo(x + inset, y + h); c.lineTo(x + inset, y + 70);
    c.quadraticCurveTo(x + inset, y + inset, x + w / 2, y + inset);
    c.quadraticCurveTo(x + w - inset, y + inset, x + w - inset, y + 70);
    c.lineTo(x + w - inset, y + h); c.closePath(); };
  arch(0); c.fillStyle = '#3d2817'; c.fill();
  arch(10);
  const sky = grad(c, 0, y, 0, y + h, [[0, '#101d3d'], [0.55, '#1d3260'], [1, '#2c4a72']]);
  c.fillStyle = sky; c.fill();
  c.save(); arch(10); c.clip();
  const r = rng(42);
  for (let i = 0; i < 70; i++) {
    const sx = x + 14 + r() * (w - 28), sy = y + 14 + r() * (h - 90);
    c.fillStyle = `rgba(255,248,220,${0.35 + r() * 0.6})`;
    c.beginPath(); c.arc(sx, sy, r() * 1.5 + 0.4, 0, Math.PI * 2); c.fill();
  }
  // Moon with halo, rooftops and a far clock tower below.
  let g = c.createRadialGradient(x + 118, y + 74, 6, x + 118, y + 74, 74);
  g.addColorStop(0, 'rgba(245,238,205,0.85)'); g.addColorStop(1, 'rgba(245,238,205,0)');
  c.fillStyle = g; c.fillRect(x, y, w, 180);
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(x + 118, y + 74, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(190,180,150,0.5)';
  for (const [dx, dy, rad] of [[-8, -4, 6], [9, 8, 4.5], [3, -13, 3.4]]) {
    c.beginPath(); c.arc(x + 118 + dx, y + 74 + dy, rad, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#0d1730';
  c.beginPath(); c.moveTo(x, y + h);
  c.lineTo(x, y + 252); c.lineTo(x + 44, y + 228); c.lineTo(x + 84, y + 252);
  c.lineTo(x + 108, y + 252); c.lineTo(x + 112, y + 196); c.lineTo(x + 124, y + 172);
  c.lineTo(x + 136, y + 196); c.lineTo(x + 140, y + 252); c.lineTo(x + w, y + 236);
  c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x + 124, y + 214, 8, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#0d1730'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x + 124, y + 214); c.lineTo(x + 124, y + 208);
  c.moveTo(x + 124, y + 214); c.lineTo(x + 129, y + 216); c.stroke();
  const r2 = rng(7);
  c.fillStyle = 'rgba(255,205,110,0.9)';
  for (let i = 0; i < 16; i++) c.fillRect(x + 8 + r2() * (w - 20), y + 246 + r2() * 44, 4, 6);
  c.restore();
  // Mullions + sill + curtains.
  c.strokeStyle = '#3d2817'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 12); c.lineTo(x + w / 2, y + h); c.stroke();
  c.lineWidth = 6;
  for (const yy of [y + 108, y + 196]) { c.beginPath(); c.moveTo(x + 8, yy); c.lineTo(x + w - 8, yy); c.stroke(); }
  arch(10); c.strokeStyle = 'rgba(230,200,150,0.25)'; c.lineWidth = 2; c.stroke();
  wood(c, x - 8, y + h, w + 16, 14, '#4a3220', '#2e1e0f', '#64452a');
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6, dir = side ? -1 : 1;
    c.fillStyle = grad(c, cx, y, cx + dir * 42, y, [[0, '#5e2230'], [1, '#3c1420']]);
    c.beginPath(); c.moveTo(cx, y + 4);
    c.bezierCurveTo(cx + dir * 44, y + 60, cx + dir * 16, y + 170, cx + dir * 34, y + 268);
    c.lineTo(cx, y + 282); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
    for (let i = 1; i < 4; i++) { c.beginPath();
      c.moveTo(cx + dir * i * 8, y + 14);
      c.bezierCurveTo(cx + dir * (i * 10), y + 110, cx + dir * i * 6, y + 200, cx + dir * (10 + i * 6), y + 272);
      c.stroke(); }
    c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(cx + dir * 22, y + 196, 5, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#8a6a3a'; c.fillRect(x - 14, y - 6, w + 28, 7);
  for (const fx of [x - 18, x + w + 18]) {
    c.beginPath(); c.arc(fx, y - 2, 8, 0, Math.PI * 2); c.fill();
  }
  // A small potted herb on the sill.
  c.fillStyle = '#7a3b26'; c.beginPath();
  c.moveTo(x + 116, y + h - 2); c.lineTo(x + 148, y + h - 2);
  c.lineTo(x + 143, y + h - 26); c.lineTo(x + 121, y + h - 26); c.closePath(); c.fill();
  c.strokeStyle = '#3f6b3a'; c.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32;
    c.beginPath(); c.moveTo(x + 132, y + h - 24);
    c.quadraticCurveTo(x + 132 + Math.cos(a) * 16, y + h - 24 + Math.sin(a) * 20,
                       x + 132 + Math.cos(a) * 26, y + h - 24 + Math.sin(a) * 32); c.stroke(); }
}

const BOOK_COLS = ['#7c2d3e', '#2d4a7c', '#3f6b3a', '#8a6a3a', '#5b3a7c', '#96502e',
                   '#275e63', '#a03a2e', '#44546e', '#6d2738'];
function drawShelf(c) {
  const { x, y, w, h } = LAYOUT.shelf;
  shadow(c, x + w / 2, y + h + 10, w * 0.58, 11, 0.45);
  wood(c, x, y, w, h, '#4a3220', '#2e1e0f', '#64452a');
  c.fillStyle = '#241708'; c.fillRect(x + 10, y + 12, w - 20, h - 24);
  const r = rng(99);
  for (let shelf = 0; shelf < 4; shelf++) {
    const top = y + 20 + shelf * 84, base = top + 66;
    let bx = x + 16;
    while (bx < x + w - 30) {
      if (r() < 0.1) { bx += 14; continue; }
      const bw = 11 + r() * 12, bh = 44 + r() * 20;
      const col = BOOK_COLS[Math.floor(r() * BOOK_COLS.length)];
      c.fillStyle = col; c.fillRect(bx, base - bh, bw, bh);
      c.fillStyle = 'rgba(255,235,190,0.75)';
      c.fillRect(bx + 2, base - bh + 6, bw - 4, 2.4);
      c.fillRect(bx + 2, base - 10, bw - 4, 2.4);
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(bx + bw - 3, base - bh, 3, bh);
      bx += bw + 2.5;
    }
    if (shelf === 1) { // leaning book + hourglass on the second shelf
      c.save(); c.translate(x + w - 38, base); c.rotate(0.22);
      c.fillStyle = '#275e63'; c.fillRect(-7, -54, 14, 54);
      c.fillStyle = 'rgba(255,235,190,0.8)'; c.fillRect(-5, -46, 10, 2.4); c.restore();
    }
    if (shelf === 2) {
      const hx = x + 34, hy = base;
      c.fillStyle = '#8a6a3a'; c.fillRect(hx - 12, hy - 46, 24, 5); c.fillRect(hx - 12, hy - 5, 24, 5);
      c.strokeStyle = 'rgba(220,235,255,0.8)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(hx - 9, hy - 41); c.lineTo(hx + 9, hy - 41);
      c.lineTo(hx - 9, hy - 5); c.lineTo(hx + 9, hy - 5); c.closePath(); c.stroke();
      c.fillStyle = '#e8c87a';
      c.beginPath(); c.moveTo(hx - 6, hy - 14); c.lineTo(hx + 6, hy - 14); c.lineTo(hx, hy - 24); c.closePath(); c.fill();
    }
    wood(c, x + 8, base, w - 16, 9, '#54381f', '#33220f', '#6e4c2c');
  }
  c.fillStyle = '#c9a45c';
  c.beginPath(); c.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2); c.fill();
  // Globe on top of the shelf.
  const gx = x + w - 34, gy = y - 24;
  c.fillStyle = grad(c, gx - 24, gy - 24, gx + 24, gy + 24, [[0, '#7fa8c9'], [1, '#33506e']]);
  c.beginPath(); c.arc(gx, gy, 24, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7d9b5e';
  for (const [dx, dy, rad] of [[-9, -7, 8], [8, 4, 7], [-2, 13, 5]]) {
    c.beginPath(); c.arc(gx + dx, gy + dy, rad, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(gx, gy, 27, Math.PI * 0.15, Math.PI * 1.05); c.stroke();
  c.fillStyle = '#3d2817'; c.fillRect(gx - 14, y - 4, 28, 5);
}

// One pocket watch. `hour` is the digit it hides: the short hand points at
// it, the long hand rests at twelve. The four watches ARE the safe code.
export function drawWatch(c, cx, cy, rad, hour, label) {
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy - rad - 9, 8, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#c9a45c'; c.fillRect(cx - 5, cy - rad - 4, 10, 7);
  const g = c.createRadialGradient(cx - rad * 0.35, cy - rad * 0.35, rad * 0.15, cx, cy, rad);
  g.addColorStop(0, '#f3d894'); g.addColorStop(0.75, '#c9a45c'); g.addColorStop(1, '#8a6a2e');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f7efdb'; c.beginPath(); c.arc(cx, cy, rad * 0.84, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(120,90,40,0.55)'; c.lineWidth = 1.4;
  c.beginPath(); c.arc(cx, cy, rad * 0.84, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#3a2c18'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold ${Math.round(rad * 0.34)}px Georgia, serif`;
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    if (n % 3 === 0 || rad > 34) {
      c.fillText(String(n), cx + Math.cos(a) * rad * 0.66, cy + Math.sin(a) * rad * 0.66);
    } else {
      c.beginPath(); c.arc(cx + Math.cos(a) * rad * 0.7, cy + Math.sin(a) * rad * 0.7, 1.8, 0, Math.PI * 2); c.fill();
    }
  }
  const ha = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#26200f'; c.lineCap = 'round';
  c.lineWidth = Math.max(3, rad * 0.1);
  c.beginPath(); c.moveTo(cx, cy);
  c.lineTo(cx + Math.cos(ha) * rad * 0.48, cy + Math.sin(ha) * rad * 0.48); c.stroke();
  c.lineWidth = Math.max(2, rad * 0.06);
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - rad * 0.72); c.stroke();
  c.fillStyle = '#8a2e2e'; c.beginPath(); c.arc(cx, cy, rad * 0.09, 0, Math.PI * 2); c.fill();
  if (label) {
    c.fillStyle = 'rgba(240,220,175,0.92)';
    c.font = `italic ${Math.round(rad * 0.36)}px Georgia, serif`;
    c.fillText(label, cx, cy + rad + 15);
  }
}

const WATCH_NAMES = ['I', 'II', 'III', 'IV'];
function drawWatches(c, code) {
  // A brass rail with four hanging pocket watches, stopped at four hours.
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(458, 92); c.lineTo(814, 92); c.stroke();
  for (const fx of [458, 814]) {
    c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(fx, 92, 7, 0, Math.PI * 2); c.fill();
  }
  for (let i = 0; i < 4; i++) {
    const cx = 502 + i * 90;
    c.strokeStyle = 'rgba(201,164,92,0.75)'; c.lineWidth = 2;
    c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(cx, 92); c.lineTo(cx, 108); c.stroke();
    c.setLineDash([]);
    shadow(c, cx + 4, 158, 40, 40, 0.25);
    drawWatch(c, cx, 152, 40, code[i], WATCH_NAMES[i]);
  }
  // Engraved plaque under the rail — the clue, in plain sight.
  rr(c, 438, 216, 182, 26, 5);
  c.fillStyle = grad(c, 0, 216, 0, 242, [[0, '#8a6a3a'], [1, '#5f4622']]); c.fill();
  c.strokeStyle = 'rgba(255,230,180,0.5)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = '#2e2010'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'italic 14.5px Georgia, serif';
  c.fillText('“Four hours keep my secret.”', 529, 230);
}

function drawVent(c, open, hasGear) {
  const { x, y, w, h } = LAYOUT.vent;
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#2a2620'], [0.6, '#17140f'], [1, '#0d0b08']]);
  rr(c, x, y, w, h, 4); c.fill();
  if (open) { // duct brickwork + a cobweb in the corner
    c.strokeStyle = 'rgba(200,170,130,0.13)'; c.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 4, y + i * 19); c.lineTo(x + w - 4, y + i * 19); c.stroke(); }
    for (let i = 0; i < 4; i++) { c.beginPath();
      c.moveTo(x + 14 + i * 26, y + (i % 2) * 19); c.lineTo(x + 14 + i * 26, y + 19 + (i % 2) * 19); c.stroke(); }
    c.strokeStyle = 'rgba(230,235,245,0.4)'; c.lineWidth = 1.1;
    for (let i = 0; i < 5; i++) { const a = (i / 4) * Math.PI * 0.5;
      c.beginPath(); c.moveTo(x + w - 2, y + 2);
      c.lineTo(x + w - 2 - Math.cos(a) * 30, y + 2 + Math.sin(a) * 30); c.stroke(); }
    for (const rad of [10, 19, 28]) { c.beginPath();
      c.arc(x + w - 2, y + 2, rad, Math.PI * 0.5, Math.PI); c.stroke(); }
  }
  if (open && hasGear) {
    // A spare gear glints inside the dark duct.
    drawGear(c, x + w / 2, y + h / 2, 24, 9, 0.4, '#c9a45c', '#7c5c26');
  } else if (open) {
    c.fillStyle = 'rgba(255,255,255,0.05)';
    c.beginPath(); c.ellipse(x + w / 2, y + h / 2, 30, 20, 0, 0, Math.PI * 2); c.fill();
  }
  if (!open) {
    const g = grad(c, x, y, x, y + h, [[0, '#6e6a62'], [1, '#45423c']]);
    c.fillStyle = g; rr(c, x, y, w, h, 4); c.fill();
    c.fillStyle = '#23221f';
    for (let i = 0; i < 5; i++) rr(c, x + 12, y + 11 + i * 13, w - 24, 6, 3), c.fill();
    c.fillStyle = '#c9c4b8';
    for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
      c.beginPath(); c.arc(sx, sy, 3.6, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#55524b'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(sx - 2.6, sy); c.lineTo(sx + 2.6, sy); c.stroke();
    }
  } else {
    // The grille leans against the wall below, screws beside it.
    c.save(); c.translate(x + 16, y + h + 34); c.rotate(-0.1);
    c.fillStyle = '#55524b'; rr(c, 0, 0, w - 18, 40, 4); c.fill();
    c.fillStyle = '#23221f';
    for (let i = 0; i < 3; i++) { rr(c, 9, 7 + i * 12, w - 36, 5, 2.5); c.fill(); }
    c.restore();
  }
  c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 2; rr(c, x, y, w, h, 4); c.stroke();
}

export function drawGear(c, cx, cy, rad, teeth, rot, col, dark) {
  c.save(); c.translate(cx, cy); c.rotate(rot);
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
    const pts = [[a, rad * 0.82], [a + step * 0.28, rad * 0.82], [a + step * 0.4, rad],
                 [a + step * 0.62, rad], [a + step * 0.74, rad * 0.82]];
    for (const [ang, rr2] of pts) {
      const px = Math.cos(ang) * rr2, py = Math.sin(ang) * rr2;
      if (i === 0 && ang === a) c.moveTo(px, py); else c.lineTo(px, py);
    }
  }
  c.closePath(); c.fill();
  c.fillStyle = dark; c.beginPath(); c.arc(0, 0, rad * 0.52, 0, Math.PI * 2); c.fill();
  c.fillStyle = col;
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate((i / 4) * Math.PI * 2);
    c.fillRect(-rad * 0.11, -rad * 0.5, rad * 0.22, rad * 0.5); c.restore();
  }
  c.beginPath(); c.arc(0, 0, rad * 0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = dark; c.beginPath(); c.arc(0, 0, rad * 0.1, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawRegulator(c, t) {
  // Wall regulator clock, pendulum swinging — the room's heartbeat.
  const { x, y, w, h } = LAYOUT.clock;
  shadow(c, x + w / 2 + 4, y + h / 2, w * 0.56, h * 0.52, 0.28);
  wood(c, x, y, w, h, '#4a3220', '#2e1e0f', '#64452a');
  rr(c, x, y, w, h, 10); c.strokeStyle = '#c9a45c'; c.lineWidth = 2; c.stroke();
  const cx = x + w / 2, cy = y + 44;
  c.fillStyle = '#f7efdb'; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6a2e'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#3a2c18'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 13px Georgia, serif';
  for (let n = 1; n <= 12; n += 3) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    c.fillText(String(n), cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
  }
  const mins = (t / 60) % 60, hrs = 11 + (t / 3600) % 1;
  const hand = (frac, len, lw) => { const a = frac * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = '#26200f'; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); c.stroke(); };
  hand((hrs % 12) / 12, 17, 4.4); hand(mins / 60, 26, 3);
  c.fillStyle = '#8a2e2e'; c.beginPath(); c.arc(cx, cy, 3.4, 0, Math.PI * 2); c.fill();
  // Glass pendulum case.
  rr(c, x + 14, y + 88, w - 28, h - 104, 6);
  c.fillStyle = 'rgba(16,12,8,0.88)'; c.fill();
  const swing = Math.sin(t * 2.4) * 0.34;
  const px = cx + Math.sin(swing) * 52, py = y + 88 + Math.cos(swing) * 52;
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, y + 90); c.lineTo(px, py); c.stroke();
  const g = c.createRadialGradient(px - 5, py - 5, 2, px, py, 15);
  g.addColorStop(0, '#f3d894'); g.addColorStop(1, '#8a6a2e');
  c.fillStyle = g; c.beginPath(); c.arc(px, py, 14, 0, Math.PI * 2); c.fill();
  rr(c, x + 14, y + 88, w - 28, h - 104, 6);
  c.strokeStyle = 'rgba(220,235,255,0.28)'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = 'rgba(220,235,255,0.10)';
  c.beginPath(); c.moveTo(x + 22, y + h - 20); c.lineTo(x + 44, y + 92);
  c.lineTo(x + 58, y + 92); c.lineTo(x + 36, y + h - 20); c.closePath(); c.fill();
}

function drawPainting(c) {
  // A gilt-framed painting of the old clock tower at dusk. The three
  // weathervane symbols along its sky quietly teach the ring order.
  const { x, y, w, h } = LAYOUT.painting;
  shadow(c, x + w / 2 + 5, y + h / 2 + 6, w * 0.54, h * 0.54, 0.3);
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#a07c34'], [0.5, '#c9a45c'], [1, '#7c5c26']]);
  rr(c, x, y, w, h, 4); c.fill();
  c.fillStyle = '#5f4622'; rr(c, x + 9, y + 9, w - 18, h - 18, 3); c.fill();
  const ix = x + 14, iy = y + 14, iw = w - 28, ih = h - 28;
  c.save(); rr(c, ix, iy, iw, ih, 2); c.clip();
  c.fillStyle = grad(c, 0, iy, 0, iy + ih, [[0, '#2c3a63'], [0.6, '#7c4a4e'], [1, '#c97e4a']]);
  c.fillRect(ix, iy, iw, ih);
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(ix + iw - 34, iy + 30, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,248,220,0.85)';
  const r = rng(5);
  for (let i = 0; i < 26; i++) { c.beginPath();
    c.arc(ix + r() * iw * 0.7, iy + r() * ih * 0.45, 1.1, 0, Math.PI * 2); c.fill(); }
  // Hills, rooftops, tower.
  c.fillStyle = '#33304e';
  c.beginPath(); c.moveTo(ix, iy + ih); c.lineTo(ix, iy + ih - 34);
  c.quadraticCurveTo(ix + iw * 0.4, iy + ih - 58, ix + iw, iy + ih - 26);
  c.lineTo(ix + iw, iy + ih); c.closePath(); c.fill();
  c.fillStyle = '#1e1c33';
  const tx = ix + iw / 2 - 17;
  c.fillRect(tx, iy + 40, 34, ih - 40);
  c.beginPath(); c.moveTo(tx - 6, iy + 42); c.lineTo(tx + 17, iy + 10); c.lineTo(tx + 40, iy + 42);
  c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(tx + 17, iy + 62, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#1e1c33'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(tx + 17, iy + 62); c.lineTo(tx + 17, iy + 53);
  c.moveTo(tx + 17, iy + 62); c.lineTo(tx + 24, iy + 65); c.stroke();
  c.fillStyle = 'rgba(255,205,110,0.95)';
  for (const [dx, dy] of [[-52, 18], [-34, 30], [40, 22], [58, 34], [-64, 34]])
    c.fillRect(ix + iw / 2 + dx, iy + ih + dy - 52, 5, 7);
  c.restore();
  c.strokeStyle = 'rgba(255,230,180,0.35)'; c.lineWidth = 1.4;
  rr(c, x + 4, y + 4, w - 8, h - 8, 3); c.stroke();
}

export const SYMBOLS = ['moon', 'star', 'gear', 'key', 'bell', 'sun'];
export function drawSymbol(c, name, cx, cy, s, col) {
  c.save(); c.translate(cx, cy); c.fillStyle = col; c.strokeStyle = col;
  if (name === 'moon') {
    // Crescent as a single path, so it never erases what is beneath.
    c.beginPath();
    c.arc(0, 0, s, Math.PI * 0.42, Math.PI * 1.58, false);
    c.quadraticCurveTo(s * 0.72, 0, Math.cos(Math.PI * 0.42) * s, Math.sin(Math.PI * 0.42) * s);
    c.closePath(); c.fill();
  } else if (name === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? s * 0.46 : s;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (name === 'gear') {
    drawGear(c, 0, 0, s, 8, 0.3, col, 'rgba(0,0,0,0.35)');
  } else if (name === 'key') {
    c.lineWidth = s * 0.34; c.lineCap = 'round';
    c.beginPath(); c.arc(-s * 0.42, 0, s * 0.44, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.95, 0); c.stroke();
    c.lineWidth = s * 0.3;
    c.beginPath(); c.moveTo(s * 0.62, 0); c.lineTo(s * 0.62, s * 0.5);
    c.moveTo(s * 0.95, 0); c.lineTo(s * 0.95, s * 0.62); c.stroke();
  } else if (name === 'bell') {
    c.beginPath();
    c.moveTo(-s * 0.72, s * 0.55);
    c.quadraticCurveTo(-s * 0.6, -s * 0.5, 0, -s * 0.78);
    c.quadraticCurveTo(s * 0.6, -s * 0.5, s * 0.72, s * 0.55);
    c.closePath(); c.fill();
    c.fillRect(-s * 0.82, s * 0.55, s * 1.64, s * 0.2);
    c.beginPath(); c.arc(0, s * 0.92, s * 0.24, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, -s * 0.9, s * 0.2, 0, Math.PI * 2); c.fill();
  } else { // sun
    c.beginPath(); c.arc(0, 0, s * 0.52, 0, Math.PI * 2); c.fill();
    c.lineWidth = s * 0.2; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68);
      c.lineTo(Math.cos(a) * s, Math.sin(a) * s); c.stroke();
    }
  }
  c.restore();
}

function drawCabinet(c, t, rings, openAmt, hasKey) {
  // The three-ring cabinet: brass dials on the door, iron key inside.
  const { x, y, w, h } = LAYOUT.cabinet;
  shadow(c, x + w / 2, y + h + 8, w * 0.58, 11, 0.45);
  wood(c, x, y, w, h, '#4a3220', '#2e1e0f', '#64452a');
  c.fillStyle = '#6b4a2c'; c.fillRect(x - 6, y - 10, w + 12, 14);
  c.fillStyle = '#c9a45c'; c.fillRect(x - 6, y - 12, w + 12, 3);
  // Decorative gears turning slowly above the cabinet.
  drawGear(c, x + 26, y - 34, 21, 9, t * 0.25, '#8a6a3a', '#4a3820');
  drawGear(c, x + 62, y - 26, 14, 8, -t * 0.38, '#a8843f', '#4a3820');
  drawGear(c, x + w - 24, y - 32, 17, 8, t * 0.3, '#7c5c26', '#40301a');
  // Interior, revealed as the door swings (drawn as a widening reveal).
  c.fillStyle = '#180f06'; c.fillRect(x + 12, y + 14, w - 24, h - 30);
  if (openAmt > 0.02) {
    c.save(); c.beginPath(); c.rect(x + 12, y + 14, (w - 24) * openAmt, h - 30); c.clip();
    c.fillStyle = grad(c, x, y, x + w, y, [[0, '#2e1e0f'], [1, '#180f06']]);
    c.fillRect(x + 12, y + 14, w - 24, h - 30);
    for (const sy of [y + 104, y + 196]) wood(c, x + 16, sy, w - 32, 8, '#54381f', '#33220f', '#6e4c2c');
    // Jars, a metronome, folded cloth on the shelves.
    for (let i = 0; i < 3; i++) {
      const jx = x + 34 + i * 42;
      c.fillStyle = ['rgba(150,190,220,0.5)', 'rgba(220,180,120,0.5)', 'rgba(170,220,170,0.45)'][i];
      rr(c, jx, y + 62, 30, 42, 6); c.fill();
      c.fillStyle = '#8a6a3a'; c.fillRect(jx + 3, y + 56, 24, 8);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(jx + 5, y + 68, 5, 30);
    }
    c.fillStyle = '#5e2230';
    c.beginPath(); c.moveTo(x + 40, y + 196); c.lineTo(x + 62, y + 132); c.lineTo(x + 84, y + 196);
    c.closePath(); c.fill();
    c.strokeStyle = '#e8c87a'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x + 62, y + 188);
    c.lineTo(x + 62 + Math.sin(t * 2.4) * 18, y + 140); c.stroke();
    if (hasKey) { // the iron door key on a hook, glinting
      const kx = x + 128, ky = y + 150;
      const g = c.createRadialGradient(kx, ky + 16, 2, kx, ky + 16, 42);
      g.addColorStop(0, 'rgba(255,225,160,0.4)'); g.addColorStop(1, 'rgba(255,225,160,0)');
      c.fillStyle = g; c.fillRect(kx - 44, ky - 28, 88, 92);
      drawSymbol(c, 'key', kx, ky + 16, 26, '#d8dce2');
    }
    c.restore();
  }
  // Door panel slides/swings away to the right as it opens.
  const dw = (w - 24) * (1 - openAmt * 0.92);
  if (dw > 6) {
    const dx = x + 12 + (w - 24 - dw);
    wood(c, dx, y + 14, dw, h - 30, '#54381f', '#38240f', '#6e4c2c');
    c.strokeStyle = 'rgba(201,164,92,0.5)'; c.lineWidth = 2;
    rr(c, dx + 10, y + 26, Math.max(4, dw - 20), h - 54, 6); c.stroke();
    if (openAmt < 0.4) {
      // Three brass rings with the current symbol in each window.
      c.fillStyle = '#2e2010'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'italic 14px Georgia, serif'; c.fillStyle = '#e8d5a8';
      c.fillText('three rings', x + w / 2, y + 48);
      for (let i = 0; i < 3; i++) {
        const cx = x + 44 + i * 46, cy = y + 96;
        const g = c.createRadialGradient(cx - 8, cy - 8, 3, cx, cy, 24);
        g.addColorStop(0, '#f3d894'); g.addColorStop(1, '#8a6a2e');
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 23, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#241708'; c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.fill();
        drawSymbol(c, SYMBOLS[rings[i]], cx, cy, 11, '#f0dcb0');
        c.fillStyle = '#e8c87a';
        c.beginPath(); c.moveTo(cx - 5, cy - 30); c.lineTo(cx + 5, cy - 30); c.lineTo(cx, cy - 23);
        c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(232,213,168,0.85)'; c.font = 'italic 13px Georgia, serif';
      c.fillText('turn · turn · turn', x + w / 2, y + 140);
      // Keyhole escutcheon below the rings.
      c.fillStyle = '#c9a45c'; c.beginPath(); c.arc(x + w / 2, y + 196, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#180f06'; c.beginPath(); c.arc(x + w / 2, y + 192, 5, 0, Math.PI * 2); c.fill();
      c.fillRect(x + w / 2 - 3, y + 192, 6, 11);
    }
  }
  c.fillStyle = '#33220f';
  c.fillRect(x + 8, y + h - 16, 16, 16); c.fillRect(x + w - 24, y + h - 16, 16, 16);
}

function drawDesk(c, t, s) {
  const { x, y, w, h } = LAYOUT.desk;
  shadow(c, x + w / 2, y + h + 6, w * 0.52, 12, 0.45);
  // Chair tucked in front, slightly askew.
  c.save(); c.translate(548, 512); c.rotate(-0.03);
  wood(c, -52, -66, 104, 16, '#54381f', '#38240f', '#6e4c2c');
  for (const lx of [-46, 38]) wood(c, lx, -50, 10, 96, '#4a3220', '#2e1e0f', '#64452a');
  c.fillStyle = '#5e2230'; rr(c, -54, -78, 108, 20, 8); c.fill();
  c.fillStyle = 'rgba(255,220,180,0.18)'; rr(c, -54, -78, 108, 7, 4); c.fill();
  c.restore();
  // Desk body and top.
  wood(c, x + 10, y + 16, w - 20, h - 16, '#4a3220', '#2e1e0f', '#64452a');
  wood(c, x - 8, y, w + 16, 20, '#64452a', '#453015', '#7d5836');
  c.fillStyle = 'rgba(255,225,175,0.2)'; c.fillRect(x - 8, y, w + 16, 3);
  // Drawer (left): slides out when opened, oil can inside until taken.
  const d = LAYOUT.drawer, slide = s.drawerAmt * 26;
  c.fillStyle = '#180f06'; rr(c, d.x, d.y, d.w, d.h, 4); c.fill();
  if (s.drawerAmt > 0.3 && !s.tookOil) {
    drawOilCan(c, d.x + 44, d.y + 34, 0.85);
    c.fillStyle = '#e8dcc0'; rr(c, d.x + 78, d.y + 16, 56, 30, 2); c.fill();
    c.strokeStyle = 'rgba(90,70,40,0.6)'; c.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { c.beginPath();
      c.moveTo(d.x + 84, d.y + 24 + i * 8); c.lineTo(d.x + 128, d.y + 24 + i * 8); c.stroke(); }
  }
  wood(c, d.x, d.y + slide * 0.35, d.w, d.h, '#54381f', '#38240f', '#6e4c2c');
  c.strokeStyle = 'rgba(201,164,92,0.45)'; c.lineWidth = 1.8;
  rr(c, d.x + 8, d.y + slide * 0.35 + 7, d.w - 16, d.h - 14, 4); c.stroke();
  c.fillStyle = '#c9a45c';
  c.beginPath(); c.arc(d.x + d.w / 2, d.y + slide * 0.35 + d.h / 2, 6, 0, Math.PI * 2); c.fill();
  // A second, plain drawer under it.
  wood(c, d.x, d.y + 66, d.w, 44, '#4e3520', '#33220f', '#64452a');
  c.strokeStyle = 'rgba(201,164,92,0.3)'; rr(c, d.x + 8, d.y + 73, d.w - 16, 30, 4); c.stroke();
  c.fillStyle = '#a8843f';
  c.beginPath(); c.arc(d.x + d.w / 2, d.y + 88, 5, 0, Math.PI * 2); c.fill();
  drawSafe(c, s);
  // On the desk: papers, an open ledger, mug, pocket-watch parts, candle.
  c.save(); c.translate(560, y + 2); c.rotate(-0.06);
  c.fillStyle = '#efe4c8'; c.fillRect(-46, -8, 92, 26);
  c.strokeStyle = 'rgba(90,70,40,0.65)'; c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { c.beginPath();
    c.moveTo(-38, -1 + i * 7); c.lineTo(34 - i * 9, -1 + i * 7); c.stroke(); }
  c.restore();
  c.save(); c.translate(668, y - 2); c.rotate(0.04);
  c.fillStyle = '#7c2d3e'; rr(c, -52, -14, 104, 30, 3); c.fill();
  c.fillStyle = '#f3ead2'; rr(c, -48, -11, 46, 24, 2); c.fill(); rr(c, 2, -11, 46, 24, 2); c.fill();
  c.strokeStyle = 'rgba(90,70,40,0.55)';
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(-42, -4 + i * 7); c.lineTo(-8, -4 + i * 7); c.stroke();
    c.beginPath(); c.moveTo(8, -4 + i * 7); c.lineTo(42, -4 + i * 7); c.stroke();
  }
  c.restore();
  c.fillStyle = '#275e63'; rr(c, 606, y - 22, 24, 24, 4); c.fill();
  c.strokeStyle = '#275e63'; c.lineWidth = 4;
  c.beginPath(); c.arc(634, y - 10, 8, -1.2, 1.2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) { c.beginPath();
    c.moveTo(612 + i * 9, y - 28);
    c.bezierCurveTo(608 + i * 9, y - 38, 618 + i * 9, y - 42, 613 + i * 9, y - 52); c.stroke(); }
  drawGear(c, 726, y - 8, 13, 8, t * 0.1, '#c9a45c', '#6e5226');
  drawGear(c, 752, y - 4, 9, 8, -t * 0.14, '#a8843f', '#5f4622');
  // Desk lamp with a green glass shade.
  const lx = 458;
  c.strokeStyle = '#2c2c30'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(lx, y + 2); c.quadraticCurveTo(lx - 4, y - 52, lx + 14, y - 74); c.stroke();
  c.fillStyle = '#2c2c30'; c.beginPath(); c.ellipse(lx, y + 3, 24, 6, 0, 0, Math.PI * 2); c.fill();
  const shade = grad(c, lx - 34, y - 96, lx + 44, y - 60,
    s.lampOn ? [[0, '#2e7d5b'], [0.5, '#46a878'], [1, '#1e5c40']]
             : [[0, '#245c44'], [1, '#173d2c']]);
  c.fillStyle = shade;
  c.beginPath(); c.moveTo(lx - 30, y - 58);
  c.quadraticCurveTo(lx - 26, y - 94, lx + 8, y - 96);
  c.quadraticCurveTo(lx + 42, y - 94, lx + 44, y - 58);
  c.quadraticCurveTo(lx + 7, y - 48, lx - 30, y - 58); c.closePath(); c.fill();
  if (s.lampOn) {
    const g = c.createRadialGradient(lx + 7, y - 54, 2, lx + 7, y - 54, 40);
    g.addColorStop(0, 'rgba(255,230,170,0.95)'); g.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx + 7, y - 54, 40, 0, Math.PI * 2); c.fill();
  }
}

export function drawOilCan(c, cx, cy, scale = 1) {
  c.save(); c.translate(cx, cy); c.scale(scale, scale);
  c.fillStyle = grad(c, -16, -20, 16, 20, [[0, '#b06a34'], [0.5, '#d18a4a'], [1, '#7c4620']]);
  c.beginPath(); c.moveTo(-15, 18); c.lineTo(-11, -12); c.lineTo(11, -12); c.lineTo(15, 18);
  c.closePath(); c.fill();
  c.strokeStyle = '#7c4620'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, -12); c.lineTo(24, -34); c.stroke();
  c.fillStyle = '#5f3416'; c.beginPath(); c.arc(25, -35, 3.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(90,50,20,0.8)'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(-17, 2, 9, Math.PI * 0.6, Math.PI * 1.7); c.stroke();
  c.fillStyle = '#f0dcb0'; rr(c, -10, -4, 20, 13, 2); c.fill();
  c.fillStyle = '#7c4620'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 9px Georgia, serif'; c.fillText('OIL', 0, 3);
  c.restore();
}

function drawSafe(c, s) {
  // The keypad safe set into the desk's right side — Lock No. 1.
  const { x, y, w, h } = LAYOUT.safe;
  c.fillStyle = '#14161a'; rr(c, x - 4, y - 4, w + 8, h + 8, 8); c.fill();
  const open = s.safeAmt;
  c.fillStyle = '#0a0b0d'; rr(c, x, y, w, h, 6); c.fill();
  if (open > 0.02) {
    c.save(); rr(c, x, y, w, h, 6); c.clip();
    c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3a2f1c'], [1, '#1c150a']]);
    c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(201,164,92,0.35)'; c.fillRect(x + 6, y + 66, w - 12, 4);
    const glow = c.createRadialGradient(x + w / 2, y + 40, 4, x + w / 2, y + 40, 86);
    glow.addColorStop(0, 'rgba(255,220,150,0.22)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = glow; c.fillRect(x, y, w, h);
    // Stacks of coins, a deed tube, and (until taken) the brass key + note.
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) {
      c.fillStyle = j % 2 ? '#c9a45c' : '#e8c87a';
      c.beginPath(); c.ellipse(x + 26 + i * 24, y + h - 16 - j * 6, 11, 4.4, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#7c2d3e'; rr(c, x + 84, y + h - 58, 40, 14, 7); c.fill();
    c.fillStyle = '#c9a45c'; c.fillRect(x + 100, y + h - 58, 6, 14);
    if (!s.tookBrass) {
      const g = c.createRadialGradient(x + 66, y + 44, 2, x + 66, y + 44, 52);
      g.addColorStop(0, 'rgba(255,225,160,0.45)'); g.addColorStop(1, 'rgba(255,225,160,0)');
      c.fillStyle = g; c.fillRect(x + 8, y, 116, 96);
      c.fillStyle = '#f3ead2'; rr(c, x + 30, y + 18, 72, 44, 3); c.fill();
      c.strokeStyle = 'rgba(90,70,40,0.7)'; c.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) { c.beginPath();
        c.moveTo(x + 38, y + 30 + i * 10); c.lineTo(x + 94 - i * 12, y + 30 + i * 10); c.stroke(); }
      drawSymbol(c, 'key', x + 66, y + 80, 20, '#e8c87a');
    }
    c.restore();
  }
  // Door face swings away (shrinks toward the right hinge).
  const dw = w * (1 - open * 0.94);
  if (dw > 5) {
    const dx = x + (w - dw);
    c.fillStyle = grad(c, dx, y, dx + dw, y + h, [[0, '#3d434c'], [0.5, '#2b3038'], [1, '#1d2127']]);
    rr(c, dx, y, dw, h, 6); c.fill();
    c.strokeStyle = 'rgba(200,215,235,0.25)'; c.lineWidth = 1.6;
    rr(c, dx + 7, y + 7, Math.max(3, dw - 14), h - 14, 5); c.stroke();
    if (open < 0.35) {
      // Mini keypad: display + 3x4 keys, one lit by the entered digits.
      c.fillStyle = '#0d1a12'; rr(c, x + 18, y + 14, 62, 24, 4); c.fill();
      c.strokeStyle = 'rgba(120,255,170,0.4)'; c.stroke();
      c.fillStyle = '#7dffb0'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 16px monospace';
      c.fillText('●'.repeat(s.entered.length).padEnd(4, '–'), x + 49, y + 27);
      for (let r2 = 0; r2 < 4; r2++) for (let col = 0; col < 3; col++) {
        const kx = x + 20 + col * 22, ky = y + 48 + r2 * 19;
        c.fillStyle = '#454c57'; rr(c, kx, ky, 18, 15, 3); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, kx, ky, 18, 5, 3); c.fill();
      }
      // Handle wheel.
      c.strokeStyle = '#c9a45c'; c.lineWidth = 5;
      c.beginPath(); c.arc(x + 108, y + 62, 19, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 4;
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5;
        c.beginPath(); c.moveTo(x + 108, y + 62);
        c.lineTo(x + 108 + Math.cos(a) * 19, y + 62 + Math.sin(a) * 19); c.stroke(); }
      c.fillStyle = '#e8c87a'; c.beginPath(); c.arc(x + 108, y + 62, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = s.safeOpen ? '#7dffb0' : '#ff7d6b';
      c.beginPath(); c.arc(x + 108, y + 26, 5, 0, Math.PI * 2); c.fill();
    }
  }
}

function drawBench(c, t, s) {
  // Workbench with the toolbox (screwdriver), clock parts and a candle.
  const { x, y, w, h } = LAYOUT.bench;
  shadow(c, x + w / 2, y + h + 4, w * 0.52, 11, 0.45);
  wood(c, x + 8, y + 18, w - 16, h - 18, '#43301e', '#2a1c0d', '#5d4028');
  wood(c, x - 6, y, w + 12, 20, '#5d4028', '#3d2817', '#755334');
  c.fillStyle = 'rgba(255,225,175,0.16)'; c.fillRect(x - 6, y, w + 12, 3);
  for (const lx of [x + 16, x + w - 34]) wood(c, lx, y + 38, 18, h - 38, '#3d2817', '#241708', '#54381f');
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x + 34, y + 44, w - 68, h - 62);
  // Half-repaired clocks waiting on the bench.
  drawWatch(c, x + 268, y - 26, 30, 11, '');
  drawGear(c, x + 318, y - 14, 17, 9, t * 0.06, '#a8843f', '#5f4622');
  c.strokeStyle = '#9aa2ac'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 238, y - 2); c.lineTo(x + 282, y - 6); c.stroke();
  c.strokeStyle = '#7c2d3e'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + 228, y - 1); c.lineTo(x + 242, y - 2); c.stroke();
  // Candle in a brass holder, flame leaning with the draught.
  const cx = x + 196;
  c.fillStyle = '#c9a45c'; c.beginPath(); c.ellipse(cx, y - 2, 17, 5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f3ead2'; rr(c, cx - 7, y - 42, 14, 40, 4); c.fill();
  c.fillStyle = 'rgba(200,180,140,0.7)'; rr(c, cx - 7, y - 42, 14, 8, 4); c.fill();
  const lean = Math.sin(t * 3.1) * 2.4;
  const fg = c.createRadialGradient(cx + lean, y - 54, 1, cx + lean, y - 54, 26);
  fg.addColorStop(0, 'rgba(255,236,180,0.95)'); fg.addColorStop(0.4, 'rgba(255,180,80,0.55)');
  fg.addColorStop(1, 'rgba(255,150,50,0)');
  c.fillStyle = fg; c.beginPath(); c.arc(cx + lean, y - 54, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffdf9e';
  c.beginPath(); c.moveTo(cx - 4, y - 44);
  c.quadraticCurveTo(cx + lean - 5, y - 58, cx + lean, y - 68);
  c.quadraticCurveTo(cx + lean + 5, y - 58, cx + 4, y - 44); c.closePath(); c.fill();
  // Toolbox: lid flips open, screwdriver glints until taken.
  const tb = LAYOUT.toolbox;
  shadow(c, tb.x + tb.w / 2, tb.y + tb.h + 4, tb.w * 0.54, 8, 0.4);
  if (s.toolboxAmt > 0.4 && !s.tookDriver) {
    const g = c.createRadialGradient(tb.x + 64, tb.y + 12, 2, tb.x + 64, tb.y + 12, 54);
    g.addColorStop(0, 'rgba(255,225,160,0.4)'); g.addColorStop(1, 'rgba(255,225,160,0)');
    c.fillStyle = g; c.fillRect(tb.x, tb.y - 34, tb.w, 70);
  }
  c.fillStyle = grad(c, tb.x, tb.y, tb.x, tb.y + tb.h, [[0, '#8a3324'], [1, '#5e2015']]);
  rr(c, tb.x, tb.y + 12, tb.w, tb.h - 12, 5); c.fill();
  c.strokeStyle = 'rgba(255,200,160,0.3)'; c.lineWidth = 1.6;
  rr(c, tb.x + 5, tb.y + 17, tb.w - 10, tb.h - 22, 4); c.stroke();
  if (s.toolboxAmt > 0.05) {
    c.fillStyle = '#2a120b'; rr(c, tb.x + 6, tb.y + 6, tb.w - 12, 16, 3); c.fill();
    if (!s.tookDriver) { // screwdriver handle poking out
      c.save(); c.translate(tb.x + 58, tb.y + 12); c.rotate(-0.5);
      c.fillStyle = '#c0392b'; rr(c, -6, -30, 12, 30, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, -6, -30, 5, 30, 3); c.fill();
      c.restore();
    }
    // Open lid leaning back.
    c.save(); c.translate(tb.x + 4, tb.y + 14); c.rotate(-0.5 * s.toolboxAmt);
    c.fillStyle = grad(c, 0, -20, 0, 0, [[0, '#9c3d2a'], [1, '#6e2818']]);
    rr(c, 0, -20, tb.w - 8, 20, 5); c.fill();
    c.restore();
  } else {
    c.fillStyle = grad(c, tb.x, tb.y, tb.x, tb.y + 22, [[0, '#9c3d2a'], [1, '#6e2818']]);
    rr(c, tb.x, tb.y, tb.w, 22, 6); c.fill();
    c.strokeStyle = '#3d3d42'; c.lineWidth = 4;
    c.beginPath(); c.arc(tb.x + tb.w / 2, tb.y + 2, 17, Math.PI, 0); c.stroke();
    c.fillStyle = '#c9a45c'; rr(c, tb.x + tb.w / 2 - 8, tb.y + 18, 16, 13, 2); c.fill();
  }
  // Stool + a crate of gears under the bench.
  wood(c, x + 120, y + h - 6, 74, 12, '#54381f', '#38240f', '#6e4c2c');
  for (const lx of [x + 128, x + 176]) wood(c, lx, y + h + 6, 10, 26, '#43301e', '#2a1c0d', '#5d4028');
  wood(c, x + 238, y + h - 40, 72, 46, '#4e3520', '#33220f', '#64452a');
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2;
  c.strokeRect(x + 242, y + h - 36, 64, 38);
  drawGear(c, x + 262, y + h - 44, 15, 8, 0.5, '#8a6a3a', '#4a3820');
  drawGear(c, x + 290, y + h - 42, 11, 8, 1.2, '#a8843f', '#5f4622');
}

function drawDoor(c, t, s) {
  // The iron-bound door — Lock No. 3, and the way out. Three bolts on its
  // edge retract as each lock falls; dawn light spills in when it opens.
  const { x, y, w, h } = LAYOUT.door;
  shadow(c, x + w / 2, y + h + 6, w * 0.58, 12, 0.5);
  wood(c, x - 12, y - 12, w + 24, h + 12, '#3d2817', '#241708', '#54381f');
  c.fillStyle = '#c9a45c'; c.fillRect(x - 12, y - 14, w + 24, 4);
  // Opening: warm dawn beyond.
  const open = s.doorAmt;
  c.fillStyle = grad(c, x, y, x + w, y + h,
    [[0, '#f7d9a0'], [0.5, '#f0b978'], [1, '#c97e4a']]);
  c.fillRect(x, y, w, h);
  if (open > 0.02) {
    c.save(); c.beginPath(); c.rect(x, y, w * open, h); c.clip();
    const g = c.createRadialGradient(x + 40, y + 150, 8, x + 40, y + 150, 260);
    g.addColorStop(0, 'rgba(255,246,220,0.95)'); g.addColorStop(1, 'rgba(255,246,220,0)');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(90,60,40,0.55)';
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h - 90);
    c.quadraticCurveTo(x + 70, y + h - 140, x + w, y + h - 70);
    c.lineTo(x + w, y + h); c.closePath(); c.fill();
    // Birds leaving at dawn.
    c.strokeStyle = 'rgba(60,40,30,0.8)'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const bx = x + 34 + i * 34 + Math.sin(t * 0.7 + i) * 5, by = y + 84 + i * 22;
      const flap = Math.sin(t * 6 + i * 1.7) * 4;
      c.beginPath(); c.moveTo(bx - 9, by + flap);
      c.quadraticCurveTo(bx - 3, by - 3, bx, by);
      c.quadraticCurveTo(bx + 3, by - 3, bx + 9, by + flap); c.stroke();
    }
    c.restore();
    // Light spill across the floorboards.
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = grad(c, x, 0, x - 340 * open, 0,
      [[0, `rgba(255,205,130,${0.34 * open})`], [1, 'rgba(255,205,130,0)']]);
    c.fillStyle = lg;
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * open, y + h);
    c.lineTo(x - 300 * open, 660); c.lineTo(x - 380 * open, 640); c.closePath(); c.fill();
    c.restore();
  }
  // Door leaf, hinged right, foreshortening as it swings.
  const dw = w * (1 - open * 0.9);
  if (dw > 6) {
    const dx = x + (w - dw);
    wood(c, dx, y, dw, h, '#4e3520', '#2e1e0f', '#64452a');
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      c.beginPath(); c.moveTo(dx + (dw / 4) * i, y + 4); c.lineTo(dx + (dw / 4) * i, y + h - 4); c.stroke();
    }
    // Iron straps + studs.
    for (const sy of [y + 56, y + h / 2 - 14, y + h - 84]) {
      c.fillStyle = grad(c, dx, sy, dx, sy + 28, [[0, '#4a5058'], [1, '#262b31']]);
      c.fillRect(dx, sy, dw, 28);
      c.fillStyle = '#8b939e';
      const studs = Math.max(2, Math.floor(dw / 34));
      for (let i = 0; i < studs; i++) {
        c.beginPath(); c.arc(dx + 18 + i * ((dw - 30) / Math.max(1, studs - 1)), sy + 14, 4, 0, Math.PI * 2); c.fill();
      }
    }
    if (open < 0.4) {
      // Three bolts, one per lock, retracting as each falls.
      const bolts = [s.safeOpen, s.cabOpen, s.doorUnlocked];
      bolts.forEach((done, i) => {
        const by = y + 118 + i * 128, slide = done ? 26 : 0;
        c.fillStyle = '#1d2127'; rr(c, x + 2, by - 16, 58, 32, 5); c.fill();
        c.strokeStyle = 'rgba(200,215,235,0.3)'; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = grad(c, 0, by - 8, 0, by + 8, [[0, '#aeb6c0'], [1, '#6e767f']]);
        rr(c, x + 6 + slide, by - 8, 52, 16, 4); c.fill();
        c.fillStyle = done ? '#7dffb0' : '#ff7d6b';
        c.beginPath(); c.arc(x + 16, by, 4.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(240,220,175,0.9)'; c.textAlign = 'left'; c.textBaseline = 'middle';
        c.font = 'bold 13px Georgia, serif';
        c.fillText(['I', 'II', 'III'][i], x + 66, by);
      });
      // Ring handle + keyhole plate (rusty until oiled).
      const hx = x + 52, hy = y + 268;
      c.fillStyle = s.oiled ? '#c9a45c' : '#7a4a30';
      rr(c, hx - 17, hy - 40, 34, 96, 8); c.fill();
      c.strokeStyle = 'rgba(255,230,180,0.45)'; c.lineWidth = 1.8; c.stroke();
      c.strokeStyle = s.oiled ? '#e8c87a' : '#96502e'; c.lineWidth = 6;
      c.beginPath(); c.arc(hx, hy - 8, 19, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#140d06';
      c.beginPath(); c.arc(hx, hy + 30, 7, 0, Math.PI * 2); c.fill();
      c.fillRect(hx - 3.4, hy + 30, 6.8, 15);
      if (!s.oiled) { // rust streaks
        c.fillStyle = 'rgba(150,80,46,0.55)';
        for (let i = 0; i < 5; i++) c.fillRect(hx - 13 + i * 6, hy + 48, 3.4, 26 + (i % 3) * 12);
      }
    }
  }
  // Welcome mat, worn thin.
  c.fillStyle = '#4a3a28';
  c.beginPath(); c.moveTo(x - 66, y + h + 2); c.lineTo(x + w + 4, y + h + 2);
  c.lineTo(x + w + 22, y + h + 26); c.lineTo(x - 88, y + h + 26); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(232,196,130,0.4)'; c.lineWidth = 2; c.stroke();
}

function drawCat(c, t) {
  // Mainspring, the workshop cat, asleep on the rug. Breathing slowly.
  const cx = 922, cy = 594, br = Math.sin(t * 1.6) * 1.6;
  shadow(c, cx, cy + 16, 78, 13, 0.4);
  c.fillStyle = '#3a3f4a';
  c.beginPath(); c.ellipse(cx, cy, 72, 24 + br * 0.4, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#454b58';
  c.beginPath(); c.ellipse(cx - 6, cy - 7 + br * 0.3, 54, 19, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(20,22,28,0.55)'; c.lineWidth = 4;
  for (let i = 0; i < 4; i++) { c.beginPath();
    c.arc(cx - 34 + i * 20, cy - 6, 13, Math.PI * 1.15, Math.PI * 1.75); c.stroke(); }
  // Head tucked on paws, ears, closed eyes.
  c.fillStyle = '#454b58'; c.beginPath(); c.arc(cx - 58, cy - 4, 23, 0, Math.PI * 2); c.fill();
  for (const sgn of [-1, 1]) {
    c.beginPath(); c.moveTo(cx - 58 + sgn * 16, cy - 20);
    c.lineTo(cx - 58 + sgn * 22, cy - 38); c.lineTo(cx - 58 + sgn * 4, cy - 26);
    c.closePath(); c.fill();
    c.fillStyle = '#c98a94';
    c.beginPath(); c.moveTo(cx - 58 + sgn * 14, cy - 22);
    c.lineTo(cx - 58 + sgn * 19, cy - 33); c.lineTo(cx - 58 + sgn * 7, cy - 25);
    c.closePath(); c.fill(); c.fillStyle = '#454b58';
  }
  c.strokeStyle = '#22252c'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (const sgn of [-1, 1]) { c.beginPath();
    c.arc(cx - 58 + sgn * 9, cy - 6, 5, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  c.fillStyle = '#c98a94'; c.beginPath(); c.arc(cx - 58, cy + 3, 2.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4e5563';
  c.beginPath(); c.ellipse(cx - 40, cy + 15, 17, 7, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(cx - 14, cy + 17, 17, 7, 0, 0, Math.PI * 2); c.fill();
  // Tail curled round, tip flicking in a dream.
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(cx + 66, cy + 6);
  c.quadraticCurveTo(cx + 86, cy + 22, cx + 44, cy + 24);
  c.quadraticCurveTo(cx + 16, cy + 25, cx + 2, cy + 20 + Math.sin(t * 2.2) * 2); c.stroke();
  // Floating Zzz.
  c.fillStyle = 'rgba(220,230,250,0.75)'; c.textAlign = 'left'; c.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.35 + i / 3) % 1;
    c.font = `italic ${13 + ph * 13}px Georgia, serif`;
    c.globalAlpha = 0.8 * (1 - ph);
    c.fillText('z', cx - 76 + ph * 16, cy - 34 - ph * 42);
  }
  c.globalAlpha = 1;
}

export function drawDust(c, t) {
  const r = rng(1234);
  c.fillStyle = 'rgba(255,240,205,0.5)';
  for (let i = 0; i < 46; i++) {
    const bx = r() * W, by = 70 + r() * 500, sp = 4 + r() * 9, ph = r() * 9;
    const px = (bx + t * sp) % W, py = by + Math.sin(t * 0.5 + ph) * 14;
    c.globalAlpha = 0.1 + 0.22 * Math.abs(Math.sin(t * 0.4 + ph));
    c.beginPath(); c.arc(px, py, 1.3 + (i % 3) * 0.6, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawRoom(c, t, s) {
  drawWalls(c, t, s.lampOn);
  drawWindow(c, t);
  drawShelf(c);
  drawWatches(c, s.code);
  drawVent(c, s.ventOpen, s.ventGear);
  drawRegulator(c, t);
  drawPainting(c);
  drawCabinet(c, t, s.rings, s.cabAmt, s.cabKeyInside);
  drawBench(c, t, s);
  drawDesk(c, t, s);
  drawDoor(c, t, s);
  drawCat(c, t);
  drawDust(c, t);
  // Vignette to seat the room in the frame.
  const v = c.createRadialGradient(640, 380, 380, 640, 380, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}
