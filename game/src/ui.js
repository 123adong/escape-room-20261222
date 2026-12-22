// Interface for The Clockmaker's Last Hour: HUD with the three-lock
// checklist, inventory bar, and every overlay — title, keypad close-up,
// three-ring dial, inspect panels, help, pause and the dawn win screen.
// Draw functions also register clickable buttons into state.buttons.
import { W, H, rr, grad, drawWatch, drawSymbol, drawGear, drawOilCan, SYMBOLS } from './room.js';

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', desc: 'A red-handled screwdriver. Four screws somewhere are nervous.' },
  oil:         { name: 'Oil can', desc: 'Clock oil, still half full. Rust hates this stuff.' },
  brassKey:    { name: 'Brass winding key', desc: 'Heavy brass, square shank. It winds something with rings.' },
  note:        { name: "Clockmaker's note", desc: 'His handwriting, hurried but kind. Click the cabinet to use it.' },
  gear:        { name: 'Spare gear', desc: 'Nine teeth, freshly oiled. A mechanism somewhere is missing this.' },
  ironKey:     { name: 'Iron door key', desc: 'Cold, heavy, unmistakably the way out — once the lock turns.' },
};

export function panel(c, x, y, w, h, alpha = 0.94) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 34; c.shadowOffsetY = 10;
  rr(c, x, y, w, h, 14);
  c.fillStyle = `rgba(30,21,14,${alpha})`; c.fill();
  c.restore();
  rr(c, x, y, w, h, 14);
  c.strokeStyle = 'rgba(201,164,92,0.75)'; c.lineWidth = 2; c.stroke();
  rr(c, x + 7, y + 7, w - 14, h - 14, 10);
  c.strokeStyle = 'rgba(201,164,92,0.28)'; c.lineWidth = 1.2; c.stroke();
  // Corner screws.
  c.fillStyle = '#c9a45c';
  for (const [sx, sy] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) {
    c.beginPath(); c.arc(sx, sy, 4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(60,40,10,0.8)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(sx - 2.6, sy + 1); c.lineTo(sx + 2.6, sy - 1); c.stroke();
  }
}

export function button(c, s, id, x, y, w, h, label, opts = {}) {
  const hover = s.mouse.x >= x && s.mouse.x <= x + w && s.mouse.y >= y && s.mouse.y <= y + h;
  s.buttons.push({ id, x, y, w, h, label });
  rr(c, x, y, w, h, 9);
  c.fillStyle = opts.primary
    ? grad(c, x, y, x, y + h, hover ? [[0, '#e8c87a'], [1, '#b98f3e']] : [[0, '#c9a45c'], [1, '#96702e']])
    : grad(c, x, y, x, y + h, hover ? [[0, '#5d4630'], [1, '#42301e']] : [[0, '#463322'], [1, '#2e2013']]);
  c.fill();
  c.strokeStyle = hover ? '#f0dcb0' : 'rgba(201,164,92,0.65)';
  c.lineWidth = hover ? 2.2 : 1.6; c.stroke();
  c.fillStyle = opts.primary ? '#2e2010' : '#f0dcb0';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `${opts.bold ? 'bold ' : ''}${opts.size || 18}px Georgia, serif`;
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  return hover;
}

export function fmtTime(sec) {
  const m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

const LOCKS = [
  ['I', 'Keypad safe'],
  ['II', 'Three rings'],
  ['III', 'Iron door'],
];

export function drawHUD(c, s) {
  // Top bar: title, lock checklist, timer / clicks / hints, icon buttons.
  c.fillStyle = grad(c, 0, 0, 0, 50, [[0, 'rgba(24,16,10,0.96)'], [1, 'rgba(24,16,10,0.88)']]);
  c.fillRect(0, 0, W, 50);
  c.fillStyle = 'rgba(201,164,92,0.55)'; c.fillRect(0, 49, W, 1.6);
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 19px Georgia, serif';
  c.fillText("The Clockmaker's Last Hour", 18, 26);
  drawGear(c, 322, 25, 12, 8, s.t * 0.5, '#c9a45c', '#4a3820');
  // Checklist pills.
  const done = [s.safeOpen, s.cabOpen, s.doorUnlocked];
  LOCKS.forEach(([num, label], i) => {
    const x = 368 + i * 176, y = 9, w = 164, h = 32;
    rr(c, x, y, w, h, 16);
    c.fillStyle = done[i] ? 'rgba(46,94,62,0.92)' : 'rgba(58,42,26,0.92)'; c.fill();
    c.strokeStyle = done[i] ? '#7dffb0' : 'rgba(201,164,92,0.6)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = done[i] ? '#c9ffd9' : '#e8d5a8';
    c.font = 'bold 15px Georgia, serif'; c.textAlign = 'left';
    c.fillText(`${done[i] ? '✓' : '🔒'} ${num} · ${label}`, x + 14, y + h / 2 + 1);
  });
  c.textAlign = 'right'; c.fillStyle = '#e8d5a8'; c.font = '16px Georgia, serif';
  c.fillText(`⏱ ${fmtTime(s.elapsed)}   🖱 ${s.clicks}   💡 ${s.hintsLeft}`, 1128, 26);
  button(c, s, 'hint', 1140, 8, 40, 34, '💡', { size: 17 });
  button(c, s, 'help', 1186, 8, 40, 34, '?', { size: 19, bold: true });
  button(c, s, 'mute', 1232, 8, 40, 34, s.muted ? '🔇' : '🔊', { size: 15 });
}

export function itemIcon(c, id, cx, cy, scale = 1) {
  c.save(); c.translate(cx, cy); c.scale(scale, scale);
  if (id === 'screwdriver') {
    c.rotate(-0.7);
    c.fillStyle = '#c0392b'; rr(c, -7, 2, 14, 30, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, -7, 2, 5, 30, 3); c.fill();
    c.fillStyle = '#9aa2ac'; c.fillRect(-2.6, -30, 5.2, 32);
    c.fillStyle = '#6e767f'; c.beginPath();
    c.moveTo(-2.6, -30); c.lineTo(2.6, -30); c.lineTo(0, -38); c.closePath(); c.fill();
  } else if (id === 'oil') {
    drawOilCan(c, 0, 6, 1.05);
  } else if (id === 'brassKey') {
    drawSymbol(c, 'key', 0, 0, 30, '#e8c87a');
  } else if (id === 'ironKey') {
    drawSymbol(c, 'key', 0, 0, 30, '#d8dce2');
  } else if (id === 'note') {
    c.rotate(-0.08);
    c.fillStyle = '#f3ead2'; rr(c, -22, -28, 44, 56, 3); c.fill();
    c.strokeStyle = 'rgba(120,90,40,0.6)'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(90,70,40,0.75)';
    for (let i = 0; i < 5; i++) { c.beginPath();
      c.moveTo(-15, -17 + i * 10); c.lineTo(15 - (i % 3) * 6, -17 + i * 10); c.stroke(); }
    c.fillStyle = '#8a2e2e'; c.beginPath(); c.arc(12, 19, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f0dcb0'; c.font = 'bold 9px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✦', 12, 20);
  } else if (id === 'gear') {
    drawGear(c, 0, 0, 30, 9, 0.4, '#c9a45c', '#5f4622');
  }
  c.restore();
}

export function drawInventory(c, s) {
  const y = 642;
  c.fillStyle = grad(c, 0, y, 0, H, [[0, 'rgba(24,16,10,0.92)'], [1, 'rgba(16,10,6,0.97)']]);
  c.fillRect(0, y, W, H - y);
  c.fillStyle = 'rgba(201,164,92,0.55)'; c.fillRect(0, y, W, 1.6);
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#c9a45c'; c.font = 'italic 15px Georgia, serif';
  c.fillText('Satchel', 20, y + 22);
  c.fillStyle = 'rgba(232,213,168,0.65)'; c.font = '12.5px Georgia, serif';
  c.fillText(s.selected ? `Using: ${ITEMS[s.selected].name} — click where it belongs`
                        : 'Click an item to examine · click again to put it back', 20, y + 48);
  // Six slots, centred.
  const slot = 86, gap = 10, total = 6 * slot + 5 * gap, x0 = (W - total) / 2 + 60;
  for (let i = 0; i < 6; i++) {
    const x = x0 + i * (slot + gap), yy = y + 7, id = s.inventory[i];
    const sel = id && s.selected === id;
    rr(c, x, yy, slot, 64, 10);
    c.fillStyle = sel ? 'rgba(120,90,40,0.55)' : 'rgba(58,42,26,0.55)'; c.fill();
    c.strokeStyle = sel ? '#f0dcb0' : 'rgba(201,164,92,0.45)';
    c.lineWidth = sel ? 2.6 : 1.4; c.stroke();
    if (id) {
      s.buttons.push({ id: 'item:' + id, x, y: yy, w: slot, h: 64, label: ITEMS[id].name });
      itemIcon(c, id, x + slot / 2, yy + 26, 0.78);
      c.fillStyle = '#f0dcb0'; c.textAlign = 'center';
      c.font = '11.5px Georgia, serif';
      c.fillText(ITEMS[id].name.replace(' winding', '').replace(' door', ''), x + slot / 2, yy + 56);
      c.fillStyle = 'rgba(232,213,168,0.55)'; c.font = '10px Georgia, serif';
      c.textAlign = 'left'; c.fillText(String(i + 1), x + 6, yy + 10);
    } else {
      c.fillStyle = 'rgba(201,164,92,0.16)';
      c.beginPath(); c.arc(x + slot / 2, yy + 32, 13, 0, Math.PI * 2); c.fill();
    }
  }
  button(c, s, 'restart', 1172, y + 16, 92, 46, '↻ Restart', { size: 15 });
}

export function drawMessage(c, s) {
  if (!s.message) return;
  c.font = '17px Georgia, serif';
  const w = Math.min(920, c.measureText(s.message).width + 56);
  const x = (W - w) / 2, y = 598;
  rr(c, x, y, w, 38, 19);
  c.fillStyle = 'rgba(20,13,8,0.88)'; c.fill();
  c.strokeStyle = 'rgba(201,164,92,0.6)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = '#f3ead2'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(s.message, W / 2, y + 20);
}

export function drawHoverLabel(c, s, label, x, y) {
  c.font = 'bold 16px Georgia, serif';
  const w = c.measureText(label).width + 30;
  const lx = Math.max(8, Math.min(W - w - 8, x - w / 2));
  const ly = Math.max(58, y - 46);
  rr(c, lx, ly, w, 32, 16);
  c.fillStyle = 'rgba(20,13,8,0.9)'; c.fill();
  c.strokeStyle = '#e8c87a'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = '#f0dcb0'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, lx + w / 2, ly + 17);
}

function dim(c, a = 0.55) { c.fillStyle = `rgba(8,5,3,${a})`; c.fillRect(0, 0, W, H); }

export function drawTitle(c, s) {
  dim(c, 0.48);
  const x = 290, y = 62, w = 700, h = 564;
  panel(c, x, y, w, h, 0.92);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  drawWatch(c, W / 2, y + 92, 46, 11, '');
  c.fillStyle = '#f0dcb0'; c.font = 'bold 47px Georgia, serif';
  c.fillText("The Clockmaker's", W / 2, y + 176);
  c.fillStyle = '#e8c87a'; c.font = 'bold 54px Georgia, serif';
  c.fillText('LAST HOUR', W / 2, y + 228);
  c.strokeStyle = 'rgba(201,164,92,0.7)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(W / 2 - 190, y + 262); c.lineTo(W / 2 + 190, y + 262); c.stroke();
  drawGear(c, W / 2, y + 262, 11, 8, s.t * 0.6, '#c9a45c', '#4a3820');
  c.fillStyle = '#e8d5a8'; c.font = 'italic 18.5px Georgia, serif';
  const lines = [
    'Midnight. The old clockmaker has locked you in his workshop —',
    'a keypad safe, a cabinet of three rings, and one rusted iron door.',
    'Everything you need is in this one room. Some of it is hiding',
    'in plain sight. Escape before his last hour runs out.',
  ];
  lines.forEach((ln, i) => c.fillText(ln, W / 2, y + 294 + i * 27));
  button(c, s, 'start', W / 2 - 150, y + 412, 300, 58, '🔑  Begin the escape', { primary: true, bold: true, size: 21 });
  button(c, s, 'difficulty', W / 2 - 252, y + 482, 240, 42,
    `Difficulty: ${s.difficulty}`, { size: 16 });
  button(c, s, 'help', W / 2 + 12, y + 482, 240, 42, 'How to play  (H)', { size: 16 });
  c.fillStyle = 'rgba(232,213,168,0.6)'; c.font = '13.5px Georgia, serif';
  c.fillText(`Room No. ${s.seed} — every room number hides a different code and ring order` +
    (s.best ? `   ·   Best escape ${fmtTime(s.best)}` : ''), W / 2, y + h - 18);
}

export function drawKeypad(c, s) {
  dim(c, 0.5);
  const x = 330, y = 66, w = 620, h = 588;
  panel(c, x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 30px Georgia, serif';
  c.fillText('🔒  Lock I — the keypad safe', W / 2, y + 44);
  c.fillStyle = '#e8d5a8'; c.font = 'italic 16.5px Georgia, serif';
  c.fillText('Four hours keep my secret. The watches on the wall remember them.', W / 2, y + 76);
  // The clue, in plain sight, right above the keys: four stopped watches.
  for (let i = 0; i < 4; i++) {
    const cx = W / 2 - 168 + i * 112;
    drawWatch(c, cx, y + 140, 42, s.code[i], ['I', 'II', 'III', 'IV'][i]);
    if (s.difficulty === 'Story') {
      c.fillStyle = '#7dffb0'; c.font = 'bold 17px Georgia, serif';
      c.fillText(String(s.code[i]), cx, y + 204);
    }
  }
  // Display.
  rr(c, W / 2 - 150, y + 226, 300, 58, 10);
  c.fillStyle = s.keypadFlash > 0 ? '#3a1410' : '#0d1a12'; c.fill();
  c.strokeStyle = s.keypadFlash > 0 ? '#ff7d6b' : 'rgba(125,255,176,0.55)';
  c.lineWidth = 2; c.stroke();
  c.fillStyle = s.keypadFlash > 0 ? '#ff9d8b' : '#7dffb0';
  c.font = 'bold 36px monospace';
  const shown = s.entered.split('').map(() => '●').join(' ');
  c.fillText((shown + ' –'.repeat(4 - s.entered.length)).trim() || '– – – –', W / 2, y + 256);
  // Keys 1-9, C 0 ⌫, then Open.
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    button(c, s, 'key:' + k, W / 2 - 168 + col * 116, y + 302 + row * 62, 104, 52, k,
      { size: 24, bold: true });
  });
  button(c, s, 'key:open', W / 2 - 168, y + 302 + 4 * 62, 220, 52, 'Open safe', { primary: true, bold: true, size: 19 });
  button(c, s, 'close', W / 2 + 64, y + 302 + 4 * 62, 104, 52, 'Step back', { size: 16 });
}

export function drawDial(c, s) {
  dim(c, 0.5);
  const x = 250, y = 66, w = 780, h = 588;
  panel(c, x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 30px Georgia, serif';
  c.fillText('🔒  Lock II — the cabinet of three rings', W / 2, y + 44);
  c.fillStyle = '#e8d5a8'; c.font = 'italic 16.5px Georgia, serif';
  const status = !s.wound ? 'The rings will not turn. Something must wind them first.'
    : !s.gearFitted ? 'Wound — but a gear is missing; the rings spin freely and catch on nothing.'
    : 'Wound and geared. Click a ring to turn it; set the three symbols, then pull the lever.';
  c.fillText(status, W / 2, y + 78);
  // The note, if found, pinned beside the rings.
  if (s.inventory.includes('note')) {
    c.save(); c.translate(x + 118, y + 238); c.rotate(-0.05);
    c.fillStyle = '#f3ead2'; rr(c, -88, -118, 176, 236, 5); c.fill();
    c.strokeStyle = 'rgba(120,90,40,0.6)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#8a2e2e'; c.beginPath(); c.arc(0, -104, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a3820'; c.font = 'italic 15.5px Georgia, serif';
    c.fillText('For whoever', 0, -72);
    c.fillText('is locked in —', 0, -50);
    s.noteLines.forEach((ln, i) => c.fillText(ln, 0, -28 + i * 21));
    c.font = 'italic 14px Georgia, serif'; c.fillStyle = '#7c5c26';
    c.fillText('— E. Wren, clockmaker', 0, 100);
    c.restore();
  } else {
    c.fillStyle = 'rgba(232,213,168,0.75)'; c.font = 'italic 16px Georgia, serif';
    c.fillText('A note somewhere must say which symbols, and in what order…', x + 150, y + 238);
  }
  // Three big brass rings.
  for (let i = 0; i < 3; i++) {
    const cx = W / 2 - 60 + i * 168, cy = y + 252, rad = 74;
    const g = c.createRadialGradient(cx - 26, cy - 26, 8, cx, cy, rad);
    g.addColorStop(0, '#f3d894'); g.addColorStop(0.7, '#c9a45c'); g.addColorStop(1, '#8a6a2e');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill();
    // Teeth around the ring.
    c.fillStyle = '#a8843f';
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + s.ringAnim[i];
      c.save(); c.translate(cx + Math.cos(a) * (rad + 4), cy + Math.sin(a) * (rad + 4));
      c.rotate(a); c.fillRect(-4, -6, 9, 12); c.restore();
    }
    c.fillStyle = '#241708'; c.beginPath(); c.arc(cx, cy, rad - 20, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(240,220,175,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, rad - 20, 0, Math.PI * 2); c.stroke();
    // Neighbour symbols peeking above and below the window.
    const cur = s.rings[i];
    drawSymbol(c, SYMBOLS[(cur + SYMBOLS.length - 1) % SYMBOLS.length], cx, cy - 40, 13, 'rgba(240,220,175,0.4)');
    drawSymbol(c, SYMBOLS[(cur + 1) % SYMBOLS.length], cx, cy + 40, 13, 'rgba(240,220,175,0.4)');
    drawSymbol(c, SYMBOLS[cur], cx, cy, 30, '#f0dcb0');
    c.fillStyle = '#e8c87a';
    c.beginPath(); c.moveTo(cx - 9, cy - rad - 22); c.lineTo(cx + 9, cy - rad - 22);
    c.lineTo(cx, cy - rad - 9); c.closePath(); c.fill();
    c.fillStyle = '#e8d5a8'; c.font = 'italic 15px Georgia, serif';
    c.fillText(['first', 'second', 'third'][i], cx, cy + rad + 34);
    s.buttons.push({ id: 'ring:' + i, x: cx - rad, y: cy - rad, w: rad * 2, h: rad * 2, label: 'ring ' + (i + 1) });
    button(c, s, 'ringup:' + i, cx - 26, cy + rad + 48, 52, 36, '▲', { size: 16 });
  }
  const ready = s.wound && s.gearFitted;
  button(c, s, 'lever', W / 2 - 40, y + 486, 300, 56,
    ready ? '⚙  Pull the lever' : '⚙  Lever (stuck)', { primary: ready, bold: true, size: 20 });
  button(c, s, 'close', W / 2 + 276, y + 486, 130, 56, 'Step back', { size: 16 });
  if (s.dialFlash > 0) {
    c.fillStyle = '#ff9d8b'; c.font = 'italic 17px Georgia, serif';
    c.fillText('The rings shudder and settle back. Wrong symbols.', W / 2 + 110, y + 464);
  }
}

export function drawInspect(c, s) {
  dim(c, 0.45);
  const ins = s.inspect;
  const w = 640, h = ins.art ? 520 : 400, x = (W - w) / 2, y = (H - h) / 2 - 16;
  panel(c, x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 29px Georgia, serif';
  c.fillText(ins.title, W / 2, y + 48);
  let ty = y + 92;
  if (ins.art === 'watches') {
    for (let i = 0; i < 4; i++) {
      const cx = W / 2 - 195 + i * 130;
      drawWatch(c, cx, y + 168, 54, s.code[i], ['I', 'II', 'III', 'IV'][i]);
      if (s.difficulty === 'Story') {
        c.fillStyle = '#7dffb0'; c.font = 'bold 19px Georgia, serif';
        c.fillText(String(s.code[i]), cx, y + 252);
      }
    }
    ty = y + 292;
  } else if (ins.art === 'note') {
    c.save(); c.translate(W / 2, y + 196); c.rotate(-0.03);
    c.fillStyle = '#f3ead2'; rr(c, -150, -104, 300, 208, 5); c.fill();
    c.strokeStyle = 'rgba(120,90,40,0.6)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#8a2e2e'; c.beginPath(); c.arc(0, -88, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a3820'; c.font = 'italic 17px Georgia, serif';
    c.fillText('For whoever is locked in —', 0, -54);
    s.noteLines.forEach((ln, i) => c.fillText(ln, 0, -36 + i * 21));
    c.font = 'italic 15px Georgia, serif'; c.fillStyle = '#7c5c26';
    c.fillText('— E. Wren, clockmaker', 0, 90);
    c.restore();
    ty = y + 336;
  } else if (ins.art && ITEMS[ins.art]) {
    itemIcon(c, ins.art, W / 2, y + 168, 2.1);
    ty = y + 262;
  }
  c.fillStyle = '#e8d5a8'; c.font = '17.5px Georgia, serif';
  ins.lines.forEach((ln, i) => c.fillText(ln, W / 2, ty + i * 27));
  button(c, s, 'close', W / 2 - 90, y + h - 72, 180, 48, 'Put it back', { primary: true, size: 17 });
}

export function drawHelp(c, s) {
  dim(c, 0.55);
  const x = 300, y = 70, w = 680, h = 566;
  panel(c, x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 31px Georgia, serif';
  c.fillText('How to escape', W / 2, y + 46);
  const rows = [
    ['🖱  Click', 'Search the room. Hovering names what you can touch.'],
    ['🎒  Satchel', 'Found things collect below. Click one to examine it,'],
    ['', 'then click where it belongs to use it.'],
    ['🔒  Three locks', 'I · keypad safe   II · three rings   III · iron door.'],
    ['', 'Each lock, opened, hands you the means for the next.'],
    ['👀  Plain sight', 'The safe code is on the wall. The ring order is written'],
    ['', 'down — once you can read it. Search drawers and boxes.'],
    ['💡  Hints', 'The bulb (or ?) spends a hint, pointed at your next step.'],
    ['⌨  Keys', 'H help · M mute · R restart · Esc step back / pause'],
    ['', '1–6 pick a satchel item · digits type on the keypad'],
    ['', '← → choose a hotspot, Enter touches it.'],
    ['↻  Replay', 'Every room number changes the code and the ring order.'],
  ];
  c.textAlign = 'left';
  rows.forEach(([k, v], i) => {
    const ry = y + 104 + i * 34;
    c.fillStyle = '#e8c87a'; c.font = 'bold 17px Georgia, serif';
    c.fillText(k, x + 52, ry);
    c.fillStyle = '#e8d5a8'; c.font = '16.5px Georgia, serif';
    c.fillText(v, x + 216, ry);
  });
  button(c, s, 'close', W / 2 - 100, y + h - 74, 200, 50, 'Back to the room', { primary: true, size: 17 });
}

export function drawPause(c, s) {
  dim(c, 0.6);
  const x = 440, y = 190, w = 400, h = 330;
  panel(c, x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0dcb0'; c.font = 'bold 36px Georgia, serif';
  c.fillText('⏸  Paused', W / 2, y + 58);
  c.fillStyle = '#e8d5a8'; c.font = 'italic 16.5px Georgia, serif';
  c.fillText('The pendulum waits. So does the cat.', W / 2, y + 98);
  button(c, s, 'resume', W / 2 - 130, y + 130, 260, 52, 'Resume', { primary: true, bold: true, size: 19 });
  button(c, s, 'restart', W / 2 - 130, y + 196, 260, 48, '↻ Restart this room', { size: 16 });
  button(c, s, 'newroom', W / 2 - 130, y + 256, 260, 48, '🎲 A different room', { size: 16 });
}

export function rankFor(s) {
  const score = s.elapsed + s.clicks * 2 + s.hintsUsed * 90;
  if (score < 240) return ['Grand Clockmaker', 'Wren himself could not have done it faster.'];
  if (score < 420) return ['Master of the Rings', 'Every lock fell like it wanted to.'];
  if (score < 720) return ['Journeyman Escapist', 'Out before the kettle boiled twice.'];
  if (score < 1200) return ['Apprentice, Escaped', 'The cat is impressed. Slightly.'];
  return ['Out, Eventually', 'Dawn found you — but you found the door.'];
}

export function drawWin(c, s) {
  const x = 330, y = 92, w = 620, h = 520;
  panel(c, x, y, w, h, 0.9);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9a8'; c.font = 'bold 46px Georgia, serif';
  c.fillText('🌅  You escaped!', W / 2, y + 58);
  const [rank, quip] = rankFor(s);
  c.fillStyle = '#e8c87a'; c.font = 'italic 21px Georgia, serif';
  c.fillText(rank, W / 2, y + 104);
  c.fillStyle = '#e8d5a8'; c.font = 'italic 16.5px Georgia, serif';
  c.fillText(quip, W / 2, y + 134);
  c.strokeStyle = 'rgba(201,164,92,0.6)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(W / 2 - 200, y + 160); c.lineTo(W / 2 + 200, y + 160); c.stroke();
  const stats = [
    ['⏱  Escape time', fmtTime(s.elapsed)],
    ['🖱  Clicks', String(s.clicks)],
    ['💡  Hints used', String(s.hintsUsed)],
    ['🎚  Difficulty', s.difficulty],
    ['🏠  Room No.', String(s.seed)],
    ['🏆  Best escape', s.best ? fmtTime(s.best) : fmtTime(s.elapsed)],
  ];
  stats.forEach(([k, v], i) => {
    const ry = y + 196 + i * 40;
    c.textAlign = 'left'; c.fillStyle = '#e8d5a8'; c.font = '18px Georgia, serif';
    c.fillText(k, W / 2 - 190, ry);
    c.textAlign = 'right'; c.fillStyle = '#f0dcb0'; c.font = 'bold 19px Georgia, serif';
    c.fillText(v, W / 2 + 190, ry);
  });
  c.textAlign = 'center';
  button(c, s, 'newroom', W / 2 - 268, y + h - 82, 258, 54, '🎲  A different room', { primary: true, bold: true, size: 18 });
  button(c, s, 'restart', W / 2 + 10, y + h - 82, 258, 54, '↻  Same room again', { size: 18 });
}
