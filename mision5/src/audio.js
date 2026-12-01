// Música generativa lo-fi con Web Audio API. No usa archivos de audio.
// Los navegadores solo dejan sonar tras un gesto del usuario, por eso se arranca con un botón.

const CHORDS = [
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
  [55, 59, 62, 65], // G7
  [52, 55, 59, 62], // Em7
];
const SCALE = [69, 72, 74, 76, 79, 81]; // pentatónica menor de La
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

let ctx = null;
let master = null;
let noise = null;
let timer = null;
let nextTime = 0;
let step = 0;
let bpm = 82;

function tone(freq, t, dur, type, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function kick(t) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  gain.gain.setValueAtTime(0.9, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + 0.3);
}

function hat(t) {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  src.buffer = noise;
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
  src.stop(t + 0.06);
}

function playStep(s, t, eighth) {
  const pos = s % 16;
  if (pos === 0 || pos === 6 || pos === 8 || pos === 11) kick(t);
  if (pos % 2 === 1) hat(t);

  if (pos % 8 === 0) {
    const chord = CHORDS[Math.floor(s / 8) % CHORDS.length];
    chord.forEach((n) => tone(midi(n), t, eighth * 7.5, 'triangle', 0.05));
  }
  if (pos % 2 === 0 && Math.random() < 0.5) {
    const n = SCALE[Math.floor(Math.random() * SCALE.length)];
    tone(midi(n), t, eighth * 2, 'sine', 0.08);
  }
}

function schedule() {
  const eighth = 60 / bpm / 2;
  // Programa con 200 ms de adelanto para que el ritmo no se entrecorte
  while (nextTime < ctx.currentTime + 0.2) {
    playStep(step, nextTime, eighth);
    nextTime += eighth;
    step += 1;
  }
}

export function isPlaying() {
  return timer !== null;
}

export async function start() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.7;
    const lowpass = ctx.createBiquadFilter(); // suaviza el sonido para dar aire lo-fi
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2800;
    master.connect(lowpass).connect(ctx.destination);

    noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  await ctx.resume();
  nextTime = ctx.currentTime + 0.05;
  step = 0;
  timer = setInterval(schedule, 50);
}

export function stop() {
  clearInterval(timer);
  timer = null;
  if (ctx) ctx.suspend();
}

export function setTempo(value) {
  bpm = value;
}
