import './styles.css';

// Tema: usa la preferencia guardada; si no hay, la del sistema operativo.
const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');

const saved = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(saved ? saved === 'dark' : prefersDark);

toggle.addEventListener('click', () => {
  const isDark = !root.classList.contains('dark');
  applyTheme(isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

function applyTheme(isDark) {
  root.classList.toggle('dark', isDark);
  toggle.setAttribute('aria-pressed', String(isDark));
  toggle.textContent = isDark ? 'Modo claro' : 'Modo oscuro';
}
