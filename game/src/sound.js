// Synthesized sound for The Clockmaker's Last Hour — WebAudio only,
// no audio files, nothing fetched. Every noise in the room (keypad beeps,
// ring clicks, the safe's thunk, the final door) is built from oscillators
// and filtered noise so the game stays fully offline.
let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return true;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

// One enveloped tone. `type` is an oscillator waveform; glide bends pitch.
function tone(freq, dur, { type = 'sine', gain = 0.2, glide = 0, delay = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

// A short burst of filtered noise: wood, metal, paper, rust.
function noise(dur, { gain = 0.15, freq = 1200, q = 1, delay = 0, type = 'bandpass' } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = type;
  filter.frequency.value = freq; filter.Q.value = q;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.06, { type: 'triangle', gain: 0.08 }); },
  hover() { tone(880, 0.03, { type: 'sine', gain: 0.02 }); },
  beep(n) { tone(520 + n * 60, 0.11, { type: 'square', gain: 0.045 }); },
  denied() { tone(160, 0.22, { type: 'sawtooth', gain: 0.07, glide: -50 });
             tone(150, 0.22, { type: 'sawtooth', gain: 0.07, glide: -40, delay: 0.16 }); },
  ring() { tone(1180, 0.09, { type: 'triangle', gain: 0.1 });
           noise(0.05, { gain: 0.06, freq: 3200, q: 4 }); },
  drawer() { noise(0.35, { gain: 0.12, freq: 500, q: 0.8 }); },
  paper() { noise(0.25, { gain: 0.08, freq: 2400, q: 0.6, type: 'highpass' }); },
  pickup() { tone(740, 0.1, { type: 'triangle', gain: 0.1 });
             tone(1108, 0.16, { type: 'triangle', gain: 0.1, delay: 0.08 }); },
  unlock() { noise(0.12, { gain: 0.16, freq: 900, q: 2 });
             tone(392, 0.18, { type: 'triangle', gain: 0.14, delay: 0.05 });
             tone(587, 0.24, { type: 'triangle', gain: 0.14, delay: 0.16 });
             tone(784, 0.4, { type: 'triangle', gain: 0.13, delay: 0.28 }); },
  safe() { noise(0.4, { gain: 0.2, freq: 240, q: 1.2 });
           tone(98, 0.5, { type: 'sine', gain: 0.22, glide: -30 }); },
  oil() { noise(0.5, { gain: 0.07, freq: 700, q: 0.7 }); },
  keyTurn() { noise(0.09, { gain: 0.14, freq: 2600, q: 5 });
              noise(0.09, { gain: 0.14, freq: 1900, q: 5, delay: 0.14 });
              tone(220, 0.3, { type: 'triangle', gain: 0.12, delay: 0.2 }); },
  door() { noise(1.4, { gain: 0.13, freq: 320, q: 2.5 });
           tone(73, 1.2, { type: 'sine', gain: 0.16, glide: 18 }); },
  tick() { noise(0.03, { gain: 0.05, freq: 2800, q: 6 }); },
  chime() { [659, 784, 988, 1319].forEach((f, i) =>
              tone(f, 0.9, { type: 'sine', gain: 0.11, delay: i * 0.17 })); },
  screw() { for (let i = 0; i < 4; i++)
              noise(0.05, { gain: 0.07, freq: 2000 + i * 200, q: 5, delay: i * 0.11 }); },
};
