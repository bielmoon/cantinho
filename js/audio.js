// Sons sintetizados (sem arquivos): materiais, interface e uma musiquinha para rádio/toca-discos
let ac = null, master, nbuf, muted = false;
export const setMuted = v => { muted = v; };
export function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
const vr = (v, p = 0.06) => v * (1 + (Math.random() - .5) * 2 * p);
function tone(f, dur, type = 'sine', gain = 0.2, when = 0, f2 = null, attack = 0.004, dest) {
  if (muted) return;
  const a = audio(), t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, ftype, f, Q, gain, when = 0, attack = 0.003, dest) {
  if (muted) return;
  const a = audio(), t = a.currentTime + when, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = nbuf; s.playbackRate.value = vr(1, .1); fl.type = ftype; fl.frequency.value = f; fl.Q.value = Q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest || master); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}
export const SFX = {
  wood: (v = 1) => { tone(vr(190), 0.14, 'sine', 0.5 * v, 0, 110); tone(vr(520), 0.07, 'triangle', 0.12 * v); noise(0.05, 'bandpass', vr(1100), 3, 0.3 * v); },
  glass: (v = 1) => { const b = vr(2300, .08); [1, 1.52, 2.11].forEach((m, i) => tone(b * m, 0.5 - i * 0.12, 'sine', 0.11 * v / (i + 1), 0.002)); tone(vr(260), 0.06, 'sine', 0.15 * v, 0, 160); noise(0.02, 'highpass', 5000, 1, 0.12 * v); },
  ceramic: (v = 1) => { const b = vr(1200, .08); [1, 1.63].forEach((m, i) => tone(b * m, 0.22 - i * 0.07, 'sine', 0.09 * v, 0.002)); tone(vr(150), 0.12, 'sine', 0.4 * v, 0, 90); noise(0.06, 'bandpass', 1800, 2, 0.18 * v); },
  fabric: (v = 1) => { noise(0.22, 'lowpass', vr(650), 0.8, 0.5 * v, 0, 0.03); tone(vr(85), 0.12, 'sine', 0.14 * v, 0, 60, 0.02); },
  paper: (v = 1) => { noise(0.06, 'bandpass', vr(3200), 1.3, 0.32 * v); noise(0.09, 'bandpass', vr(2200), 1.0, 0.2 * v, 0.045); tone(vr(170), 0.07, 'sine', 0.25 * v, 0, 120); },
  plastic: (v = 1) => { tone(vr(320), 0.06, 'triangle', 0.25 * v, 0, 200); noise(0.035, 'bandpass', vr(2400), 2.5, 0.25 * v); tone(vr(900), 0.03, 'sine', 0.08 * v, 0.01); },
  metal: (v = 1) => { const b = vr(880, .1); [1, 2.76, 5.4].forEach((m, i) => tone(b * m, 0.35 - i * 0.09, 'sine', 0.07 * v / (i + 1), 0.002)); tone(vr(170), 0.1, 'sine', 0.3 * v, 0, 100); noise(0.03, 'bandpass', 3000, 2, 0.12 * v); },
  box: (v = 1) => { noise(0.18, 'bandpass', 480, 1.4, 0.45 * v); noise(0.1, 'bandpass', 1500, 2, 0.15 * v, 0.08); tone(110, 0.16, 'sine', 0.3 * v, 0, 80); },
  boxOpen: () => { SFX.box(); noise(0.3, 'highpass', 3500, 0.7, 0.08, 0.12, 0.05); noise(0.12, 'bandpass', 2600, 1.5, 0.1, 0.25); },
  pop: () => { tone(vr(380), 0.14, 'sine', 0.22, 0, 820); noise(0.05, 'bandpass', 2600, 2, 0.06); },
  pick: () => tone(vr(560), 0.08, 'sine', 0.1, 0, 760),
  deny: () => { tone(240, 0.09, 'triangle', 0.13, 0, 190); tone(200, 0.1, 'triangle', 0.1, 0.09, 160); },
  click: () => { tone(2600, 0.025, 'square', 0.05); tone(1500, 0.03, 'square', 0.045, 0.035); },
  rot: () => tone(vr(900, .03), 0.03, 'sine', 0.04),
  drawer: (open) => { noise(0.28, 'bandpass', open ? 700 : 520, 1.2, 0.25, 0, 0.04); tone(open ? 140 : 110, 0.08, 'sine', 0.3, open ? 0.24 : 0.22, 90); noise(0.04, 'bandpass', 1800, 2, 0.12, open ? 0.25 : 0.23); },
  shutter: () => { noise(0.04, 'highpass', 3000, 1, 0.3); noise(0.06, 'bandpass', 1500, 2, 0.25, 0.07); tone(1800, 0.05, 'sine', 0.05, 0.09); },
  chime: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.6, 'sine', 0.08, i * 0.09)); },
  ding: () => { tone(1568, 0.4, 'sine', 0.1); tone(2093, 0.5, 'sine', 0.08, 0.11); },
  bubble: () => { for (let i = 0; i < 5; i++) tone(vr(500 + i * 120, .2), 0.08, 'sine', 0.07, i * 0.07 + Math.random() * 0.03, vr(1100 + i * 150, .2)); },
  ring: () => { for (let i = 0; i < 14; i++) { tone(2200, 0.05, 'square', 0.035, i * 0.07); tone(2650, 0.05, 'square', 0.03, i * 0.07 + 0.035); } },
  match: () => { noise(0.18, 'bandpass', 2500, 0.8, 0.25, 0, 0.01); noise(0.4, 'lowpass', 900, 0.5, 0.08, 0.1, 0.1); },
  spin: () => { tone(300, 0.4, 'sine', 0.05, 0, 520); },
  switch: () => { tone(1200, 0.02, 'square', 0.04); noise(0.02, 'bandpass', 4000, 2, 0.08); },
};

/* ---------- música (rádio / toca-discos / caixinha aero) ---------- */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const CHORDS = [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]];
const sources = new Map();   // id -> timbre
let musicTimer = null, step = 0, nextT = 0, bus = null;
const TIMBRE = {
  radio: { wave: 'triangle', cut: 1500, hiss: 0.012, gain: 0.07, base: 60 },
  record: { wave: 'sine', cut: 2400, crackle: true, gain: 0.09, base: 57 },
  aero: { wave: 'sine', cut: 5000, bell: true, gain: 0.07, base: 72 },
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function schedule() {
  const a = audio();
  if (!sources.size) return;
  const tm = TIMBRE[[...sources.values()].at(-1)];
  if (!bus) { bus = a.createBiquadFilter(); bus.type = 'lowpass'; bus.connect(master); }
  bus.frequency.value = tm.cut;
  while (nextT < a.currentTime + 0.4) {
    const when = Math.max(0, nextT - a.currentTime), beat = step % 8, chord = CHORDS[Math.floor(step / 8) % 4];
    if (beat === 0) chord.forEach(n => tone(mtof(tm.base - 12 + n), 2.2, tm.wave, tm.gain * 0.5, when, null, 0.08, bus));
    if (beat % 2 === 0 || Math.random() < 0.35) {
      const n = tm.base + chord[Math.floor(Math.random() * 4)] + (Math.random() < .5 ? 12 : 0);
      tone(mtof(n), tm.bell ? 0.9 : 0.5, tm.wave, tm.gain, when + Math.random() * 0.02, null, tm.bell ? 0.003 : 0.02, bus);
      if (tm.bell) tone(mtof(n) * 2.01, 0.4, 'sine', tm.gain * 0.3, when, null, 0.003, bus);
    }
    if (tm.crackle && Math.random() < 0.6) noise(0.01, 'highpass', 3000, 1, 0.04, when + Math.random() * 0.2, 0.001, bus);
    if (tm.hiss) noise(0.32, 'bandpass', 5000, 0.5, tm.hiss, when, 0.05, bus);
    nextT += 0.3; step++;
  }
}
export function setMusic(id, timbre, on) {
  if (on) sources.set(id, timbre); else sources.delete(id);
  if (sources.size && !musicTimer) { nextT = audio().currentTime + 0.05; musicTimer = setInterval(schedule, 120); schedule(); }
  if (!sources.size && musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
