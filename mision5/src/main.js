import './styles.css';
import { start, stop, setTempo, isPlaying } from './audio.js';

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

/* ---------- Equalizador interactivo ---------- */
const eq = document.getElementById('eq');
const bpm = document.getElementById('bpm');
const bpmOut = document.getElementById('bpm-out');
const BARS = 20;

for (let i = 0; i < BARS; i++) {
  const bar = document.createElement('span');
  bar.className =
    'animate-eq h-full flex-1 origin-bottom rounded-sm bg-accent dark:bg-accent-night';
  // Retraso y duración distintos por barra para que no vayan sincronizadas
  bar.style.animationDelay = `${(i * 137) % 700}ms`;
  bar.style.animationDuration = `calc(var(--eq-speed, 0.9s) * ${0.7 + (i % 5) * 0.15})`;
  eq.append(bar);
}

/* ---------- Sonido ---------- */
const playBtn = document.getElementById('play');

playBtn.addEventListener('click', async () => {
  if (isPlaying()) {
    stop();
    playBtn.textContent = '▶ Reproducir';
    playBtn.setAttribute('aria-pressed', 'false');
  } else {
    await start();
    playBtn.textContent = '■ Parar';
    playBtn.setAttribute('aria-pressed', 'true');
  }
});

function updateTempo() {
  const value = Number(bpm.value);
  setTempo(value);
  bpmOut.textContent = `${value} BPM`;
  // A más BPM, más rápido se mueven las barras
  eq.style.setProperty('--eq-speed', `${(60 / value).toFixed(2)}s`);
}

bpm.addEventListener('input', updateTempo);
updateTempo();
