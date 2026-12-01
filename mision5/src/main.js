import './styles.css';
import * as audio from './audio.js';
import { initTimer } from './timer.js';

const root = document.documentElement;

/* ---------- Tema claro / oscuro ---------- */
const themeBtn = document.getElementById('theme-toggle');

function applyTheme(isDark) {
  root.classList.toggle('dark', isDark);
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.textContent = isDark ? '☀ Claro' : '☾ Oscuro';
}

applyTheme(root.classList.contains('dark'));

themeBtn.addEventListener('click', () => {
  const isDark = !root.classList.contains('dark');
  applyTheme(isDark);
  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  } catch {
    /* sin almacenamiento: el tema solo dura esta visita */
  }
});

/* ---------- Menú móvil ---------- */
const menuBtn = document.getElementById('menu-toggle');
const menu = document.getElementById('menu');

menuBtn.addEventListener('click', () => {
  const open = menuBtn.getAttribute('aria-expanded') === 'true';
  menuBtn.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('hidden', open);
});

menu.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.classList.add('hidden');
  }
});

/* ---------- Visualizador ---------- */
const eq = document.getElementById('eq');
const BARS = 24;
const bars = [];

for (let i = 0; i < BARS; i++) {
  const bar = document.createElement('span');
  bar.className = 'animate-eq h-full flex-1 origin-bottom rounded-sm bg-accent-night';
  bar.style.animationDelay = `${(i * 137) % 700}ms`;
  eq.append(bar);
  bars.push(bar);
}

// Con música: cada barra lee una banda de frecuencias del analizador.
// Sin música: animación CSS de reposo (animate-eq).
function draw() {
  const levels = audio.getLevels();
  if (!levels) return;
  bars.forEach((bar, i) => {
    const bin = Math.round(1 + (i / BARS) ** 1.6 * 34); // más barras para graves que para agudos
    bar.style.transform = `scaleY(${Math.max(0.04, levels[bin] / 255)})`;
  });
  requestAnimationFrame(draw);
}

/* ---------- Reproductor ---------- */
const playBtn = document.getElementById('play');
const bpm = document.getElementById('bpm');
const bpmOut = document.getElementById('bpm-out');
const vol = document.getElementById('vol');
const volOut = document.getElementById('vol-out');
const presetBtns = [...document.querySelectorAll('[data-preset]')];
const channelInputs = [...document.querySelectorAll('input[name="channel"]')];
const nowTitle = document.getElementById('now-title');
const nowMeta = document.getElementById('now-meta');
let current = audio.PRESETS.lofi;

function setPlayingUI(on) {
  playBtn.textContent = on ? '■ Parar' : '▶ Reproducir';
  playBtn.setAttribute('aria-pressed', String(on));
  bars.forEach((bar) => {
    bar.classList.toggle('animate-eq', !on); // la animación CSS taparía el transform del analizador
    if (!on) bar.style.transform = '';
  });
  if (on) requestAnimationFrame(draw);
}

async function togglePlay() {
  if (audio.isPlaying()) {
    audio.stop();
    setPlayingUI(false);
    return;
  }
  try {
    await audio.start();
    setPlayingUI(true);
  } catch (err) {
    console.error('Audio:', err);
    playBtn.textContent = 'Error de audio (mira la consola)';
  }
}

function updateNowPlaying() {
  nowTitle.textContent = current.title;
  nowMeta.textContent = `${current.label} · ${bpm.value} BPM`;
}

function updateTempo() {
  audio.setTempo(Number(bpm.value));
  bpmOut.textContent = `${bpm.value} BPM`;
  updateNowPlaying();
}

function selectPreset(name) {
  current = audio.setPreset(name);
  presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === name)));
  bpm.value = current.bpm;
  channelInputs.forEach((input) => {
    input.checked = current.channels.includes(input.value);
    audio.setChannel(input.value, input.checked);
  });
  updateTempo();
}

playBtn.addEventListener('click', togglePlay);
bpm.addEventListener('input', updateTempo);
vol.addEventListener('input', () => {
  audio.setVolume(vol.value / 100);
  volOut.textContent = `${vol.value} %`;
});
presetBtns.forEach((btn) => btn.addEventListener('click', () => selectPreset(btn.dataset.preset)));
channelInputs.forEach((input) =>
  input.addEventListener('change', () => audio.setChannel(input.value, input.checked)),
);

// Espacio = play/pausa, salvo si el foco está en un control (ahí el espacio ya hace algo)
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.target.closest('input, button, a, summary, textarea')) return;
  e.preventDefault();
  togglePlay();
});

selectPreset('lofi');

/* ---------- Pomodoro ---------- */
initTimer({ onFinish: () => audio.chime() });
