// Motor de música generativa con Web Audio API. No usa archivos de audio:
// cada sonido se sintetiza con osciladores o con ruido blanco.
// Los navegadores solo dejan sonar tras un gesto del usuario, por eso start() va en un botón.

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

export const CHANNELS = ['kick', 'snare', 'clap', 'hat', 'bass', 'chords', 'melody', 'rain', 'crackle'];

// Valores por defecto: cada estilo solo declara lo que cambia
const DEFAULTS = {
  swing: 0,
  kick: [],
  snare: [],
  clap: [],
  hat: [],
  chordSteps: [],
  chordLen: 4,
  chordWave: 'triangle',
  chordVol: 0.1,
  chordAttack: 0.03,
  bass: [],
  bassMode: 'pattern', // 'pattern' toca la raíz; 'walk' recorre las notas del acorde (jazz)
  bassShift: -24,
  bassWave: 'triangle',
  bassLen: 2,
  bassVol: 0.25,
  lead: 'none', // 'random' | 'arp' | 'none'
  leadChance: 0,
  leadWave: 'sine',
  leadLen: 2,
  leadVol: 0.15,
};

// Cada estilo es solo datos: el mismo motor los toca todos
const STYLES = {
  lofi: {
    label: 'lo-fi',
    title: 'Flujo profundo',
    bpm: 82,
    swing: 0.35,
    chords: [
      [69, 72, 76, 79], // Am7
      [65, 69, 72, 76], // Fmaj7
      [67, 71, 74, 77], // G7
      [64, 67, 71, 74], // Em7
    ],
    chordSteps: [0],
    chordLen: 15,
    chordVol: 0.12,
    chordAttack: 0.05,
    bass: [0, 10],
    bassLen: 5,
    bassVol: 0.3,
    kick: [0, 7, 10],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    lead: 'random',
    leadChance: 0.3,
    scale: [69, 72, 74, 76, 79, 81],
    leadVol: 0.22,
    channels: ['kick', 'snare', 'hat', 'bass', 'chords', 'melody', 'crackle'],
  },
  synth: {
    label: 'synthwave',
    title: 'Autopista nocturna',
    bpm: 112,
    chords: [
      [69, 72, 76], // Am
      [65, 69, 72], // F
      [60, 64, 67], // C
      [67, 71, 74], // G
    ],
    chordSteps: [0, 8],
    chordLen: 6,
    chordWave: 'sawtooth',
    chordVol: 0.05,
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassWave: 'sawtooth',
    bassLen: 1.5,
    bassVol: 0.12,
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hat: [2, 6, 10, 14],
    lead: 'arp',
    leadWave: 'square',
    leadVol: 0.06,
    channels: ['kick', 'snare', 'hat', 'bass', 'chords', 'melody'],
  },
  chiptune: {
    label: 'chiptune',
    title: 'Nivel 8-bit',
    bpm: 140,
    chords: [
      [72, 76, 79], // C
      [67, 71, 74], // G
      [69, 72, 76], // Am
      [65, 69, 72], // F
    ],
    chordSteps: [0, 8],
    chordLen: 3,
    chordWave: 'square',
    chordVol: 0.03,
    bass: [0, 4, 8, 12],
    bassWave: 'square',
    bassLen: 1.8,
    bassVol: 0.08,
    kick: [0, 8],
    snare: [4, 12],
    hat: [2, 6, 10, 14],
    lead: 'arp',
    leadWave: 'square',
    leadVol: 0.05,
    channels: ['kick', 'snare', 'hat', 'bass', 'chords', 'melody'],
  },
  jazz: {
    label: 'jazz',
    title: 'Café a medianoche',
    bpm: 96,
    swing: 0.5,
    chords: [
      [62, 65, 69, 72, 76], // Dm9
      [55, 59, 65, 69, 76], // G13
      [60, 64, 67, 71, 74], // Cmaj9
      [57, 61, 64, 67, 70], // A7b9
    ],
    chordSteps: [0, 10],
    chordLen: 3,
    chordVol: 0.07,
    bass: [0, 4, 8, 12],
    bassMode: 'walk',
    bassLen: 3.5,
    bassVol: 0.3,
    kick: [0, 8],
    hat: [0, 4, 6, 8, 12, 14], // patrón de ride
    lead: 'random',
    leadChance: 0.25,
    scale: [74, 77, 79, 81, 84, 86], // re dórico
    leadVol: 0.16,
    channels: ['kick', 'hat', 'bass', 'chords', 'melody', 'crackle'],
  },
  house: {
    label: 'house',
    title: 'Deploy en viernes',
    bpm: 124,
    chords: [
      [69, 72, 76, 79],
      [65, 69, 72, 76],
      [67, 71, 74, 77],
      [64, 67, 71, 74],
    ],
    chordSteps: [6, 14],
    chordLen: 2,
    chordWave: 'square',
    chordVol: 0.035,
    bass: [2, 6, 10, 14],
    bassWave: 'sawtooth',
    bassLen: 1.5,
    bassVol: 0.12,
    kick: [0, 4, 8, 12],
    clap: [4, 12],
    hat: [2, 6, 10, 14],
    channels: ['kick', 'clap', 'hat', 'bass', 'chords'],
  },
  dnb: {
    label: 'drum & bass',
    title: 'Compilación rápida',
    bpm: 172,
    chords: [
      [57, 60, 64], // Am
      [52, 55, 59], // Em
      [53, 57, 60], // F
      [55, 59, 62], // G
    ],
    chordSteps: [0],
    chordLen: 16,
    chordWave: 'sine',
    chordVol: 0.1,
    chordAttack: 0.4,
    bass: [0, 10],
    bassWave: 'sawtooth',
    bassLen: 6,
    bassVol: 0.12,
    kick: [0, 10],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    lead: 'random',
    leadChance: 0.15,
    scale: [69, 72, 74, 76, 79, 81],
    leadWave: 'triangle',
    leadVol: 0.12,
    channels: ['kick', 'snare', 'hat', 'bass', 'chords', 'melody'],
  },
  trap: {
    label: 'trap',
    title: 'Bucle infinito',
    bpm: 140,
    chords: [
      [57, 60, 64], // Am
      [53, 57, 60], // F
      [52, 55, 59], // Em
      [52, 56, 59], // E
    ],
    chordSteps: [0],
    chordLen: 16,
    chordWave: 'sine',
    chordVol: 0.1,
    chordAttack: 0.3,
    bass: [0, 7, 11], // 808: sigue al bombo
    bassLen: 4,
    bassVol: 0.35,
    kick: [0, 7, 11],
    clap: [8], // medio tiempo
    hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    lead: 'random',
    leadChance: 0.2,
    scale: [81, 84, 88, 91, 93],
    leadVol: 0.12,
    channels: ['kick', 'clap', 'hat', 'bass', 'chords', 'melody'],
  },
  ambient: {
    label: 'lluvia',
    title: 'Lluvia en la ventana',
    bpm: 66,
    chords: [
      [57, 64, 67, 72],
      [53, 60, 64, 69],
      [48, 55, 64, 67],
      [55, 62, 67, 71],
    ],
    chordSteps: [0],
    chordLen: 18,
    chordWave: 'sine',
    chordVol: 0.14,
    chordAttack: 0.9,
    bass: [0],
    bassWave: 'sine',
    bassLen: 16,
    bassVol: 0.25,
    lead: 'random',
    leadChance: 0.12,
    scale: [69, 72, 76, 79, 81, 84],
    leadWave: 'triangle',
    leadLen: 8,
    leadVol: 0.12,
    channels: ['bass', 'chords', 'melody', 'rain'],
  },
};

export const PRESETS = Object.fromEntries(
  Object.entries(STYLES).map(([name, style]) => [name, { ...DEFAULTS, ...style }]),
);

let ctx = null;
let master = null;
let analyser = null;
let levels = null;
let noise = null;
let loops = [];
const channels = {};

let preset = PRESETS.lofi;
const enabled = new Set(preset.channels);
let bpm = preset.bpm;
let volume = 0.8;
let timer = null;
let nextTime = 0;
let step = 0;

function ensureContext() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  // Cadena final: volumen → filtro → compresor → analizador → altavoces
  master = ctx.createGain();
  master.gain.value = volume * 2;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 6000;
  const comp = ctx.createDynamicsCompressor();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.75;
  levels = new Uint8Array(analyser.frequencyBinCount);
  master.connect(lowpass).connect(comp).connect(analyser).connect(ctx.destination);

  // Un GainNode por pista: apagar una pista es poner su ganancia a 0
  for (const name of CHANNELS) {
    const gain = ctx.createGain();
    gain.gain.value = enabled.has(name) ? 1 : 0;
    gain.connect(master);
    channels[name] = gain;
  }

  // 2 s de ruido blanco, reutilizado por charles, caja, palmas, lluvia y vinilo
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

/* ---------- Instrumentos ---------- */

function tone(freq, t, dur, type, vol, dest, attack = 0.03) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.05));
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.1);
}

function kick(t) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(160, t);
  osc.frequency.exponentialRampToValueAtTime(50, t + 0.18);
  gain.gain.setValueAtTime(0.9, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(gain).connect(channels.kick);
  osc.start(t);
  osc.stop(t + 0.32);
}

function noiseHit(t, dest, filterType, freq, vol, dur) {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  src.buffer = noise;
  filter.type = filterType;
  filter.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(dest);
  src.start(t, Math.random() * 1.5); // empieza en un punto distinto del ruido cada vez
  src.stop(t + dur + 0.02);
}

function snare(t) {
  noiseHit(t, channels.snare, 'bandpass', 1800, 0.45, 0.18);
  tone(190, t, 0.1, 'triangle', 0.25, channels.snare, 0.005);
}

// Palmas: tres golpes de ruido muy seguidos, como varias manos a la vez
function clap(t) {
  [0, 0.012, 0.024].forEach((d) => noiseHit(t + d, channels.clap, 'bandpass', 1200, 0.4, 0.03));
  noiseHit(t + 0.03, channels.clap, 'bandpass', 1200, 0.3, 0.15);
}

function hat(t, vol) {
  noiseHit(t, channels.hat, 'highpass', 7000, vol, 0.05);
}

// Sonidos continuos: lluvia y siseo de vinilo
function startLoops() {
  const loop = (dest, type, freq, vol) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(dest);
    src.start();
    loops.push(src);
  };
  loop(channels.rain, 'lowpass', 1400, 0.3);
  loop(channels.crackle, 'bandpass', 3000, 0.025);
}

/* ---------- Secuenciador ---------- */

function playStep(s, t, sixteenth) {
  const p = preset;
  const pos = s % 16; // 16 semicorcheas = 1 compás
  const chord = p.chords[Math.floor(s / 16) % p.chords.length];

  if (pos % 4 === 2) t += p.swing * sixteenth; // swing: retrasa los contratiempos

  if (p.kick.includes(pos)) kick(t);
  if (p.snare.includes(pos)) snare(t);
  if (p.clap.includes(pos)) clap(t);
  if (p.hat.includes(pos)) hat(t, pos % 4 === 0 ? 0.14 : 0.08);

  if (p.chordSteps.includes(pos)) {
    chord.forEach((n) =>
      tone(midi(n), t, sixteenth * p.chordLen, p.chordWave, p.chordVol, channels.chords, p.chordAttack),
    );
  }

  if (p.bass.includes(pos)) {
    let note = chord[0];
    if (p.bassMode === 'walk') {
      // Bajo caminante: una nota del acorde distinta en cada tiempo
      note = [chord[0], chord[2], chord[1], chord[3] ?? chord[1]][Math.floor(pos / 4)];
    } else if (p.bass.length > 4 && pos % 4 === 2) {
      note += 12; // octava arriba en los contratiempos (synthwave)
    }
    tone(midi(note + p.bassShift), t, sixteenth * p.bassLen, p.bassWave, p.bassVol, channels.bass);
  }

  if (p.lead === 'arp') {
    const n = chord[s % chord.length] + 12;
    tone(midi(n), t, sixteenth * 0.9, p.leadWave, p.leadVol, channels.melody, 0.005);
  } else if (p.lead === 'random' && pos % 2 === 0 && Math.random() < p.leadChance) {
    const n = p.scale[Math.floor(Math.random() * p.scale.length)];
    tone(midi(n), t, sixteenth * p.leadLen, p.leadWave, p.leadVol, channels.melody);
  }

  // Gotas sueltas sobre la lluvia y chasquidos sueltos del vinilo
  if (Math.random() < 0.15) tone(1800 + Math.random() * 2200, t, 0.05, 'sine', 0.05, channels.rain, 0.002);
  if (Math.random() < 0.3) noiseHit(t + Math.random() * sixteenth, channels.crackle, 'highpass', 2500, 0.25, 0.008);
}

function schedule() {
  const sixteenth = 60 / bpm / 4;
  // Programa con 120 ms de adelanto: el reloj de audio es preciso, setInterval no
  while (nextTime < ctx.currentTime + 0.12) {
    playStep(step, nextTime, sixteenth);
    nextTime += sixteenth;
    step += 1;
  }
}

/* ---------- API pública ---------- */

export function isPlaying() {
  return timer !== null;
}

export async function start() {
  ensureContext();
  await ctx.resume();
  nextTime = ctx.currentTime + 0.05;
  step = 0;
  startLoops();
  timer = setInterval(schedule, 25);
}

export function stop() {
  clearInterval(timer);
  timer = null;
  loops.forEach((src) => src.stop());
  loops = [];
  ctx?.suspend();
}

export function setTempo(value) {
  bpm = value;
}

export function setVolume(value) {
  volume = value;
  if (master) master.gain.setTargetAtTime(value * 2, ctx.currentTime, 0.05);
}

export function setChannel(name, on) {
  if (on) enabled.add(name);
  else enabled.delete(name);
  // Rampa corta para que no haga "clic" al cortar
  if (channels[name]) channels[name].gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03);
}

export function setPreset(name) {
  preset = PRESETS[name];
  bpm = preset.bpm;
  return preset;
}

export function getLevels() {
  if (!analyser || !isPlaying()) return null;
  analyser.getByteFrequencyData(levels);
  return levels;
}

// Campanita de fin de Pomodoro: suena aunque la música esté parada
export async function chime() {
  ensureContext();
  await ctx.resume();
  [76, 79, 84].forEach((n, i) => tone(midi(n), ctx.currentTime + i * 0.22, 1.4, 'sine', 0.3, master));
}
