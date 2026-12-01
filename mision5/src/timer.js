// Temporizador Pomodoro. Cuenta con la hora real (Date.now) en vez de
// restar 1 por segundo, así no se desfasa si la pestaña se queda en segundo plano.

export function initTimer({ onFinish }) {
  const display = document.getElementById('timer');
  const status = document.getElementById('timer-status');
  const startBtn = document.getElementById('timer-start');
  const resetBtn = document.getElementById('timer-reset');
  const modeBtns = [...document.querySelectorAll('[data-minutes]')];

  let duration = 25 * 60 * 1000;
  let remaining = duration;
  let endAt = 0;
  let tick = null;

  const format = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  function render() {
    display.textContent = format(remaining);
    document.title = tick ? `${format(remaining)} · Zumbido` : 'Zumbido · Música para programar';
  }

  function run() {
    if (remaining === 0) remaining = duration;
    endAt = Date.now() + remaining;
    tick = setInterval(() => {
      remaining = Math.max(0, endAt - Date.now());
      if (remaining === 0) {
        clearInterval(tick);
        tick = null;
        startBtn.textContent = 'Empezar';
        status.textContent = '¡Tiempo! Cambia de modo y sigue.';
        onFinish();
      }
      render();
    }, 250);
    startBtn.textContent = 'Pausar';
    status.textContent = 'En marcha…';
    render();
  }

  function pause() {
    clearInterval(tick);
    tick = null;
    startBtn.textContent = 'Seguir';
    status.textContent = 'En pausa.';
    render();
  }

  function reset(minutes) {
    clearInterval(tick);
    tick = null;
    if (minutes) duration = minutes * 60 * 1000;
    remaining = duration;
    startBtn.textContent = 'Empezar';
    status.textContent = 'Listo.';
    render();
  }

  startBtn.addEventListener('click', () => (tick ? pause() : run()));
  resetBtn.addEventListener('click', () => reset());
  modeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      reset(Number(btn.dataset.minutes));
    }),
  );

  render();
}
