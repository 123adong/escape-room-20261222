// The Clockmaker's Last Hour — game logic and input.
// One room, three locks in a chain:
//   I   the keypad safe, whose code is the four stopped pocket watches;
//   II  the cabinet of three rings, wound with the brass key, geared with
//       the spare from the vent, set by the note the safe was guarding;
//   III the rusted iron door, oiled, then turned with the iron key.
// Every room number (seed) re-rolls the code and the ring order.
import { W, H, LAYOUT, drawRoom, rr, SYMBOLS } from './room.js';
import {
  ITEMS, drawHUD, drawInventory, drawMessage, drawHoverLabel,
  drawTitle, drawKeypad, drawDial, drawInspect, drawHelp, drawPause, drawWin,
} from './ui.js';
import { sfx, setMuted, isMuted } from './sound.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function mulberry(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SYMBOL_FLAVOR = {
  moon: 'who keeps the night watch,',
  star: 'small, stubborn, and steering,',
  gear: 'the heart of every clock,',
  key: 'that dreams of open doors,',
  bell: 'that tolls the final hour,',
  sun: 'promised, but not yet risen,',
};

const DIFFICULTIES = { Story: 6, Classic: 3, Expert: 1 };

let s;
function newGame(seed, difficulty = 'Classic') {
  const rand = mulberry(seed * 7919 + 13);
  // Code: four watch-hours, 1-9, no two alike so each watch reads clearly.
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const code = [];
  for (let i = 0; i < 4; i++) code.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  // Ring order: three distinct symbols; rings start scrambled off-solution.
  const syms = [...SYMBOLS.keys()];
  const solution = [];
  for (let i = 0; i < 3; i++) solution.push(syms.splice(Math.floor(rand() * syms.length), 1)[0]);
  const rings = solution.map((v) => (v + 1 + Math.floor(rand() * (SYMBOLS.length - 1))) % SYMBOLS.length);
  const names = solution.map((i) => SYMBOLS[i]);
  let best = null;
  try { best = Number(localStorage.getItem('clockmaker-best')) || null; } catch { /* file:// */ }
  s = {
    seed, difficulty, code, solution, rings,
    noteLines: [
      `first the ${names[0].toUpperCase()},`, SYMBOL_FLAVOR[names[0]],
      `then the ${names[1].toUpperCase()},`, SYMBOL_FLAVOR[names[1]],
      `and last the ${names[2].toUpperCase()}.`, 'Pull, and be free.',
    ],
    mode: 'title', t: 0, elapsed: 0, clicks: 0,
    hintsLeft: DIFFICULTIES[difficulty], hintsUsed: 0,
    inventory: [], selected: null, message: '', messageUntil: 0,
    mouse: { x: -99, y: -99 }, buttons: [], hover: null, focusIdx: -1,
    entered: '', keypadFlash: 0, dialFlash: 0, ringAnim: [0, 0, 0],
    safeOpen: false, cabOpen: false, doorUnlocked: false,
    safeAmt: 0, cabAmt: 0, doorAmt: 0, drawerAmt: 0, toolboxAmt: 0,
    drawerOpen: false, toolboxOpen: false, ventOpen: false, ventGear: true,
    tookOil: false, tookDriver: false, tookBrass: false, tookGear: false, tookIron: false,
    wound: false, gearFitted: false, oiled: false, lampOn: true,
    inspect: null, particles: [], muted: isMuted(), best, wonAt: 0,
    catPets: 0,
  };
  return s;
}

function say(msg, secs = 4.5) { s.message = msg; s.messageUntil = s.t + secs; }
function give(id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
  sfx.pickup();
}
function burst(x, y, col = '#e8c87a', n = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
                       life: 0.9 + Math.random() * 0.5, col, r: 2 + Math.random() * 3 });
  }
}

// ---- Hotspots -------------------------------------------------------------
// Order matters: smaller, specific things before the furniture behind them.
const HOTSPOTS = [
  { id: 'watches', label: 'Four stopped pocket watches', ...LAYOUT.watches },
  { id: 'safe', label: 'Keypad safe — Lock I', ...LAYOUT.safe },
  { id: 'drawer', label: 'Desk drawer', ...LAYOUT.drawer },
  { id: 'toolbox', label: 'Toolbox', ...LAYOUT.toolbox },
  { id: 'cabinet', label: 'Cabinet of three rings — Lock II', ...LAYOUT.cabinet },
  { id: 'door', label: 'Iron door — Lock III', ...LAYOUT.door },
  { id: 'vent', label: 'Vent grille', ...LAYOUT.vent },
  { id: 'painting', label: 'Painting: the clock tower', ...LAYOUT.painting },
  { id: 'shelf', label: 'Bookshelf', ...LAYOUT.shelf },
  { id: 'window', label: 'Window', ...LAYOUT.window },
  { id: 'clock', label: 'Regulator clock', ...LAYOUT.clock },
  { id: 'lamp', label: 'Desk lamp', ...LAYOUT.lamp },
  { id: 'bench', label: 'Workbench', ...LAYOUT.bench },
  { id: 'cat', label: 'Mainspring, the cat', ...LAYOUT.cat },
  { id: 'desk', label: 'The clockmaker’s desk', ...LAYOUT.desk },
];
function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function inspect(title, lines, art = null) {
  s.inspect = { title, lines, art };
  s.mode = 'inspect';
  sfx.paper();
}

function useWrong(item, where) {
  say(`The ${ITEMS[item].name.toLowerCase()} does nothing ${where}.`);
  sfx.click();
}

function touch(id) {
  const sel = s.selected;
  switch (id) {
    case 'watches':
      inspect('Four stopped pocket watches', [
        'Each watch stopped at a different hour, long hands at twelve.',
        'I · II · III · IV — read the short hands, left to right.',
        'Someone left this clue hanging in plain sight.',
      ], 'watches');
      break;
    case 'safe':
      if (sel) return useWrong(sel, 'to the safe');
      if (s.safeOpen) {
        if (!s.tookBrass) return takeBrass();
        say('The safe stands open: coins, a deed tube, and dust.');
      } else { s.mode = 'keypad'; s.entered = ''; sfx.click(); }
      break;
    case 'drawer':
      if (sel) return useWrong(sel, 'to the drawer');
      if (!s.drawerOpen) {
        s.drawerOpen = true; sfx.drawer();
        say('The drawer slides open — an oil can and old letters.');
      } else if (!s.tookOil) {
        s.tookOil = true; give('oil');
        say('Took the oil can. Rust, beware.');
      } else say('Only letters now, tied with string. Not your business.');
      break;
    case 'toolbox':
      if (sel) return useWrong(sel, 'to the toolbox');
      if (!s.toolboxOpen) {
        s.toolboxOpen = true; sfx.drawer();
        say('The toolbox lid flips up. Tools, neatly kept.');
      } else if (!s.tookDriver) {
        s.tookDriver = true; give('screwdriver');
        say('Took the screwdriver.');
      } else say('Wrenches and files, all too big for anything here.');
      break;
    case 'vent':
      if (s.ventOpen) {
        if (s.ventGear && !s.tookGear) {
          s.tookGear = true; s.ventGear = false; give('gear');
          say('Took the spare gear from the duct. Nine teeth, oiled.');
        } else say('The duct is empty now, and faintly warm.');
      } else if (sel === 'screwdriver' || (!sel && s.inventory.includes('screwdriver'))) {
        s.ventOpen = true; s.selected = null; sfx.screw();
        say('Four screws out. Inside the duct: a spare gear, hidden away.');
        burst(538, 290, '#c9c4b8', 12);
      } else if (sel) return useWrong(sel, 'to the vent');
      else { say('A vent grille, screwed shut. Something glints behind the slats.'); sfx.click(); }
      break;
    case 'cabinet': return touchCabinet(sel);
    case 'door': return touchDoor(sel);
    case 'painting':
      inspect('The clock tower at dusk', [
        'Wren painted his own tower, windows lit, moon rising.',
        'On the back, in pencil: “What I lock, I also teach',
        'you to open. Look where you would look anyway.”',
      ]);
      break;
    case 'shelf':
      inspect('The bookshelf', [
        'Horology, astronomy, three volumes on escapements,',
        'and a cookbook with a gear for a bookmark.',
        'No key hidden in a hollow book. He was not that man.',
      ]);
      break;
    case 'window':
      inspect('The window', [
        'Bars, moonlight, rooftops, and the tower clock across town.',
        'Too high, too barred, and anyway — the door is the point.',
        'Dawn is coming. He promised you would be out by then.',
      ]);
      break;
    case 'clock':
      if (sel === 'gear') { say('This clock keeps perfect time. The gear belongs elsewhere.'); break; }
      inspect('The regulator clock', [
        'It ticks, unbothered, counting your last hour for you.',
        'A small plate reads: “E. Wren, maker. It never lies.”',
      ]);
      break;
    case 'lamp':
      s.lampOn = !s.lampOn; sfx.click();
      say(s.lampOn ? 'The lamp blooms green and gold again.'
                   : 'Lamp off. The moon and the candle carry on without it.');
      break;
    case 'bench':
      say('Half-repaired clocks, a candle, and the smell of machine oil.');
      sfx.click();
      break;
    case 'desk':
      say('Ledgers, cold tea, and gear teeth sorted by size. A tidy mind.');
      sfx.click();
      break;
    case 'cat': {
      s.catPets++;
      sfx.tick();
      say(s.catPets === 1 ? 'Mainspring purrs in her sleep. One ear approves of you.'
        : s.catPets === 2 ? 'She rolls over. The belly is a trap; you know this.'
        : 'Enough. She has a last hour to sleep through.');
      break;
    }
    default: break;
  }
}

function takeBrass() {
  s.tookBrass = true;
  give('brassKey'); give('note');
  say('Inside: a brass winding key — and a note in Wren’s hand.');
  burst(708, 470);
  setTimeout(() => { if (s.mode === 'play') inspectNote(); }, 650);
}
function inspectNote() {
  inspect("The clockmaker’s note", [
    'Three symbols, in order, for the cabinet of rings.',
    'He really did teach you to open what he locked.',
  ], 'note');
}

function touchCabinet(sel) {
  if (s.cabOpen) {
    if (!s.tookIron) {
      s.tookIron = true; give('ironKey');
      say('Took the iron door key from its hook. Cold and heavy.');
      burst(956, 420, '#d8dce2');
    } else say('Jars, a metronome, folded cloth. The key is yours already.');
    return;
  }
  if (sel === 'brassKey' || (!sel && s.inventory.includes('brassKey') && !s.wound)) {
    if (!s.wound) {
      s.wound = true; s.selected = null; sfx.keyTurn();
      say('The brass key winds the cabinet with a rising tick-tick-tick.');
      burst(918, 360);
      return;
    }
  }
  if (sel === 'gear' || (!sel && s.inventory.includes('gear') && !s.gearFitted)) {
    if (!s.gearFitted) {
      s.gearFitted = true; s.tookGear = true;
      s.inventory = s.inventory.filter((i) => i !== 'gear');
      if (s.selected === 'gear') s.selected = null;
      sfx.ring();
      say('The spare gear seats with a click. Now the rings can catch.');
      burst(918, 360);
      return;
    }
  }
  if (sel === 'note') { inspectNote(); return; }
  if (sel) return useWrong(sel, 'to the cabinet');
  s.mode = 'dial'; sfx.click();
}

function touchDoor(sel) {
  if (s.doorUnlocked) { say('It is open. Dawn, and the street below. Go.'); return; }
  if (!s.oiled && (sel === 'oil' || (!sel && s.inventory.includes('oil')))) {
    s.oiled = true; s.selected = null; sfx.oil();
    say('Oil soaks the rusted lock. It sighs, almost gratefully.');
    burst(1096, 360, '#d18a4a', 16);
    return;
  }
  if (sel === 'ironKey' || (!sel && s.inventory.includes('ironKey'))) {
    if (!s.oiled) {
      say('The iron key will not turn — the lock is rusted solid. It needs oil.');
      sfx.denied();
      return;
    }
    s.doorUnlocked = true; s.selected = null;
    sfx.keyTurn(); setTimeout(() => { sfx.door(); sfx.chime(); }, 350);
    say('The key turns. Three bolts, one door — open.');
    burst(1096, 360, '#ffe9a8', 40);
    s.wonAt = s.t;
    if (!s.best || s.elapsed < s.best) {
      s.best = Math.floor(s.elapsed);
      try { localStorage.setItem('clockmaker-best', String(s.best)); } catch { /* ignore */ }
    }
    setTimeout(() => { if (s.doorUnlocked) s.mode = 'win'; }, 1700);
    return;
  }
  if (sel) return useWrong(sel, 'to the door');
  const bolts = [s.safeOpen, s.cabOpen, false].filter(Boolean).length;
  say(bolts === 0 ? 'Iron-bound, three bolts, one rusted keyhole. Lock III.'
    : bolts === 1 ? 'One bolt has drawn back. Two still hold.'
    : 'Two bolts drawn. One rusted keyhole between you and dawn.');
  sfx.click();
}

// ---- Puzzles ---------------------------------------------------------------
function keypadPress(k) {
  if (k === 'C') { s.entered = ''; sfx.click(); return; }
  if (k === '⌫') { s.entered = s.entered.slice(0, -1); sfx.click(); return; }
  if (k === 'open') return trySafe();
  if (s.entered.length < 4) {
    s.entered += k;
    sfx.beep(Number(k));
    if (s.entered.length === 4) setTimeout(trySafe, 260);
  }
}
function trySafe() {
  if (s.mode !== 'keypad' || s.safeOpen) return;
  if (s.entered === s.code.join('')) {
    s.safeOpen = true; s.mode = 'play'; s.entered = '';
    sfx.unlock(); setTimeout(() => sfx.safe(), 180);
    say('Lock I falls. The safe swings open — something brass glints inside.');
    burst(708, 470, '#7dffb0', 34);
  } else {
    s.keypadFlash = 0.7; s.entered = '';
    sfx.denied();
    say('The safe buzzes, unimpressed. The watches know better.');
  }
}
function ringTurn(i, dir = 1) {
  if (!s.wound || !s.gearFitted) {
    sfx.denied();
    say(!s.wound ? 'The rings will not turn. Wind them first.'
                 : 'The rings spin freely — a gear is missing.');
    return;
  }
  s.rings[i] = (s.rings[i] + dir + SYMBOLS.length) % SYMBOLS.length;
  s.ringAnim[i] += dir * (Math.PI * 2 / SYMBOLS.length);
  sfx.ring();
}
function pullLever() {
  if (!s.wound || !s.gearFitted) {
    sfx.denied();
    say('The lever is stuck fast. ' + (!s.wound ? 'Wind the cabinet first.'
                                               : 'Fit the missing gear first.'));
    return;
  }
  if (s.rings.every((v, i) => v === s.solution[i])) {
    s.cabOpen = true; s.mode = 'play';
    sfx.unlock(); setTimeout(() => sfx.drawer(), 200);
    say('Lock II falls. The cabinet opens — an iron key hangs inside.');
    burst(918, 400, '#7dffb0', 34);
  } else {
    s.dialFlash = 1.6; sfx.denied();
  }
}

function nextHint() {
  if (!s.tookDriver) return 'Hint: the red toolbox on the workbench. Clockmakers keep screwdrivers.';
  if (!s.tookOil) return 'Hint: the desk drawer. Something in there defeats rust.';
  if (!s.safeOpen) return 'Hint: four watches, four hours, left to right — that is the safe code.';
  if (!s.tookBrass) return 'Hint: look inside the open safe. Take what glints.';
  if (!s.ventOpen) return 'Hint: the vent grille has four screws and a secret. Use the screwdriver.';
  if (!s.tookGear && !s.gearFitted) return 'Hint: take the gear from the duct.';
  if (!s.wound) return 'Hint: wind the cabinet with the brass key.';
  if (!s.gearFitted) return 'Hint: fit the spare gear into the cabinet.';
  if (!s.cabOpen) return 'Hint: the note names three symbols in order. Set the rings, pull the lever.';
  if (!s.tookIron) return 'Hint: the iron key hangs inside the open cabinet.';
  if (!s.oiled) return 'Hint: oil the rusted door lock before the key will turn.';
  if (!s.doorUnlocked) return 'Hint: the iron key, the oiled lock, dawn. Turn it.';
  return 'Hint: walk out. You have earned the morning.';
}
function spendHint() {
  if (s.mode !== 'play') return;
  if (s.hintsLeft <= 0) { say('No hints left — but the room is fair, and so is Wren.'); sfx.denied(); return; }
  s.hintsLeft--; s.hintsUsed++;
  say(nextHint(), 7);
  sfx.chime();
}

// ---- Buttons / input --------------------------------------------------------
function pressButton(id) {
  if (id === 'start') {
    s.mode = 'play'; sfx.unlock();
    say('Locked in. Three locks, one room, until dawn. Search everything.', 6);
  } else if (id === 'difficulty') {
    const order = ['Story', 'Classic', 'Expert'];
    const next = order[(order.indexOf(s.difficulty) + 1) % order.length];
    const seed = s.seed;
    newGame(seed, next);
    sfx.click();
  } else if (id === 'help') { s.prevMode = s.mode; s.mode = 'help'; sfx.click(); }
  else if (id === 'close') {
    s.mode = s.mode === 'help' ? (s.prevMode || 'title') : 'play';
    s.prevMode = null; s.inspect = null; sfx.click();
  } else if (id === 'hint') spendHint();
  else if (id === 'mute') { s.muted = !s.muted; setMuted(s.muted); if (!s.muted) sfx.click(); }
  else if (id === 'restart') { const { seed, difficulty } = s; newGame(seed, difficulty); s.mode = 'play';
    say('The room resets. Same locks, same secrets — faster this time.', 5); sfx.drawer(); }
  else if (id === 'newroom') { const d = s.difficulty;
    newGame(1 + Math.floor(Math.random() * 99999), d); s.mode = 'play';
    say(`Room No. ${s.seed}. New code, new ring order. Good luck.`, 5); sfx.drawer(); }
  else if (id === 'resume') { s.mode = 'play'; sfx.click(); }
  else if (id === 'lever') pullLever();
  else if (id.startsWith('key:')) keypadPress(id.slice(4));
  else if (id.startsWith('ringup:')) ringTurn(Number(id.slice(7)), -1);
  else if (id.startsWith('ring:')) ringTurn(Number(id.slice(5)), 1);
  else if (id.startsWith('item:')) {
    const item = id.slice(5);
    if (item === 'note' && s.selected === 'note') { inspectNote(); return; }
    if (s.selected === item) { s.selected = null; sfx.click(); }
    else {
      s.selected = item; sfx.click();
      say(item === 'note' ? 'Wren’s note. Click it again to read, or use it at the cabinet.'
                          : ITEMS[item].desc, 5);
    }
  }
}

function handleClick(x, y) {
  s.clicks++;
  // Buttons first (topmost registered last, so scan backwards).
  for (let i = s.buttons.length - 1; i >= 0; i--) {
    const b = s.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (s.mode !== 'play') return;
  const h = hotspotAt(x, y);
  if (h) touch(h.id);
  else if (s.selected) { s.selected = null; sfx.click(); }
}

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('mousemove', (ev) => { s.mouse = toGame(ev); });
canvas.addEventListener('mousedown', (ev) => {
  const p = toGame(ev); s.mouse = p; handleClick(p.x, p.y);
});
canvas.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  if (s.mode === 'play' && s.selected) { s.selected = null; sfx.click(); }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (s.mode === 'keypad') {
    if (/^[0-9]$/.test(k)) keypadPress(k);
    else if (k === 'Backspace') keypadPress('⌫');
    else if (k === 'Enter') keypadPress('open');
    else if (k === 'Escape') { s.mode = 'play'; }
    return;
  }
  if (k === 'Escape') {
    if (['inspect', 'dial', 'help'].includes(s.mode)) pressButton('close');
    else if (s.mode === 'play') s.mode = 'pause';
    else if (s.mode === 'pause') s.mode = 'play';
    return;
  }
  const lower = k.toLowerCase();
  if (lower === 'h') { if (s.mode === 'help') pressButton('close');
    else if (['play', 'title'].includes(s.mode)) pressButton('help'); }
  else if (lower === 'm') pressButton('mute');
  else if (lower === 'r' && ['play', 'pause', 'win'].includes(s.mode)) pressButton('restart');
  else if ((k === 'Enter' || k === ' ') && s.mode === 'title') { ev.preventDefault(); pressButton('start'); }
  else if (k === '?' && s.mode === 'play') spendHint();
  else if (/^[1-6]$/.test(k) && s.mode === 'play') {
    const item = s.inventory[Number(k) - 1];
    if (item) pressButton('item:' + item);
  } else if ((k === 'ArrowRight' || k === 'ArrowLeft') && s.mode === 'play') {
    ev.preventDefault();
    s.focusIdx = (s.focusIdx + (k === 'ArrowRight' ? 1 : HOTSPOTS.length - 1)) % HOTSPOTS.length;
    const h = HOTSPOTS[s.focusIdx];
    s.mouse = { x: h.x + h.w / 2, y: h.y + h.h / 2 };
    sfx.hover();
  } else if (k === 'Enter' && s.mode === 'play' && s.focusIdx >= 0) {
    s.clicks++; touch(HOTSPOTS[s.focusIdx].id);
  }
});

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

// ---- Frame loop --------------------------------------------------------------
let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  s.t += dt;
  if (s.mode === 'play' || s.mode === 'keypad' || s.mode === 'dial' || s.mode === 'inspect') {
    s.elapsed += dt;
  }
  // Ease every moving part toward its state.
  const ease = (cur, target, speed = 2.6) => cur + (target - cur) * Math.min(1, dt * speed);
  s.safeAmt = ease(s.safeAmt, s.safeOpen ? 1 : 0);
  s.cabAmt = ease(s.cabAmt, s.cabOpen ? 1 : 0);
  s.doorAmt = ease(s.doorAmt, s.doorUnlocked ? 1 : 0, 0.9);
  s.drawerAmt = ease(s.drawerAmt, s.drawerOpen ? 1 : 0, 5);
  s.toolboxAmt = ease(s.toolboxAmt, s.toolboxOpen ? 1 : 0, 5);
  s.keypadFlash = Math.max(0, s.keypadFlash - dt);
  s.dialFlash = Math.max(0, s.dialFlash - dt);
  if (s.message && s.t > s.messageUntil) s.message = '';
  s.particles = s.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; }

  s.buttons = [];
  s.cabKeyInside = s.cabOpen && !s.tookIron;
  drawRoom(c, s.t, s);
  // Particles over the room.
  for (const p of s.particles) {
    c.globalAlpha = Math.min(1, p.life);
    c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;

  if (s.mode !== 'title') { drawHUD(c, s); drawInventory(c, s); }
  if (s.mode === 'play') {
    const h = hotspotAt(s.mouse.x, s.mouse.y);
    s.hover = h ? h.id : null;
    if (h && s.mouse.y > 52 && s.mouse.y < 640) {
      c.save();
      c.strokeStyle = 'rgba(240,220,175,0.85)'; c.lineWidth = 2.2;
      c.setLineDash([8, 6]); c.lineDashOffset = -s.t * 26;
      rr(c, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10); c.stroke();
      c.restore();
      drawHoverLabel(c, s, (s.selected ? `Use ${ITEMS[s.selected].name} · ` : '') + h.label,
        h.x + h.w / 2, h.y);
    }
    canvas.style.cursor = h ? 'pointer' : 'default';
  } else {
    canvas.style.cursor = 'default';
  }
  if (s.mode === 'play' || s.mode === 'keypad' || s.mode === 'dial') drawMessage(c, s);
  if (s.mode === 'title') drawTitle(c, s);
  else if (s.mode === 'keypad') drawKeypad(c, s);
  else if (s.mode === 'dial') drawDial(c, s);
  else if (s.mode === 'inspect') drawInspect(c, s);
  else if (s.mode === 'help') drawHelp(c, s);
  else if (s.mode === 'pause') drawPause(c, s);
  else if (s.mode === 'win') drawWin(c, s);

  frames++;
  if (shot && frames > 24) window.__shotReady = true;
  requestAnimationFrame(frame);
}

// ---- Staging for screenshots + a small state hook for playtests -------------
function stage(name) {
  if (name === 'title') return;
  s.mode = 'play';
  if (name === 'cover') {
    // Mid-escape: Lock I open, satchel full, eye on the three rings.
    s.toolboxOpen = s.drawerOpen = s.ventOpen = true;
    s.tookDriver = s.tookOil = s.tookBrass = s.tookGear = true;
    s.ventGear = false; s.safeOpen = true; s.wound = true;
    s.inventory = ['screwdriver', 'oil', 'brassKey', 'note', 'gear'];
    s.elapsed = 277; s.clicks = 23; s.hintsLeft = 2; s.hintsUsed = 1;
    s.mouse = { x: 918, y: 408 };
    say('Lock I is open. The cabinet of three rings is next…', 999);
  } else if (name === 'keypad') {
    s.toolboxOpen = true; s.tookDriver = true;
    s.inventory = ['screwdriver'];
    s.mode = 'keypad';
    s.entered = s.code.slice(0, 2).join('');
    s.elapsed = 96; s.clicks = 9;
  } else if (name === 'win') {
    s.toolboxOpen = s.drawerOpen = s.ventOpen = true;
    s.tookDriver = s.tookOil = s.tookBrass = s.tookGear = s.tookIron = true;
    s.ventGear = false; s.safeOpen = s.cabOpen = s.doorUnlocked = true;
    s.wound = s.gearFitted = s.oiled = true;
    s.rings = [...s.solution];
    s.inventory = ['screwdriver', 'oil', 'brassKey', 'note', 'ironKey'];
    s.elapsed = 384; s.clicks = 41; s.hintsLeft = 2; s.hintsUsed = 1;
    s.mode = 'win';
  }
  // Snap animations to their staged state so shots are stable.
  s.safeAmt = s.safeOpen ? 1 : 0;
  s.cabAmt = s.cabOpen ? 1 : 0;
  s.doorAmt = s.doorUnlocked ? 1 : 0;
  s.drawerAmt = s.drawerOpen ? 1 : 0;
  s.toolboxAmt = s.toolboxOpen ? 1 : 0;
}

const seedParam = Number(params.get('seed'));
newGame(Number.isInteger(seedParam) && seedParam > 0 ? seedParam
  : 1 + Math.floor(Math.random() * 99999));
if (shot) stage(shot);

window.__escape = () => ({
  mode: s.mode, seed: s.seed, code: s.code.join(''), solution: [...s.solution],
  rings: [...s.rings], inventory: [...s.inventory], selected: s.selected,
  safeOpen: s.safeOpen, cabOpen: s.cabOpen, doorUnlocked: s.doorUnlocked,
  wound: s.wound, gearFitted: s.gearFitted, oiled: s.oiled,
  entered: s.entered, clicks: s.clicks, hintsLeft: s.hintsLeft,
  buttons: s.buttons.map((b) => ({ ...b })),
  hotspots: HOTSPOTS.map((h) => ({ id: h.id, x: h.x + h.w / 2, y: h.y + h.h / 2 })),
});
window.__escapeClick = (x, y) => { s.mouse = { x, y }; handleClick(x, y); };

requestAnimationFrame(frame);
