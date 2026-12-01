import './practice-clock.css';

const storageKey = 'practice-room:clock-v1';
const defaultDuration = 25 * 60_000;
function emptyState() {
  return { mode: 'stopwatch', duration: defaultDuration, elapsed: 0, started: null };
}

function restore() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (state && ['stopwatch', 'countdown'].includes(state.mode) &&
        Number.isInteger(state.duration) && state.duration >= 60000 && state.duration <= 999 * 60000 &&
        Number.isFinite(state.elapsed) && state.elapsed >= 0 &&
        (state.started === null || Number.isFinite(state.started))) return state;
  } catch { /* The clock also works without persistent storage. */ }
  return emptyState();
}

function format(milliseconds, roundUp) {
  const seconds = (roundUp ? Math.ceil : Math.floor)(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return (hours ? hours + ':' : '') + String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

export function initClock(container) {
  let state = restore();
  container.classList.add('practice-clock');
  container.innerHTML = `
    <button class="pc-trigger" type="button" aria-label="Practice timer" aria-expanded="false" aria-controls="practice-clock-panel" title="Practice timer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m6.5 2 1.5-1.5M12 14V9"/></svg>
      <span></span>
    </button>
    <section class="pc-panel" id="practice-clock-panel" aria-label="Practice timer controls" hidden>
      <div class="pc-modes" aria-label="Timer mode"><button type="button" data-mode="stopwatch">Stopwatch</button><button type="button" data-mode="countdown">Countdown</button></div>
      <div class="pc-time" role="timer" aria-label="Time"></div>
      <label class="pc-duration">Minutes <input type="number" name="minutes" inputmode="numeric" autocomplete="off" min="1" max="999" step="1" value="25" required></label>
      <div class="pc-actions"><button class="pc-toggle" type="button"></button><button class="pc-reset" type="button">Reset</button></div>
    </section>
    <span class="pc-live" role="status"></span>`;
  const get = selector => container.querySelector(selector);
  const trigger = get('.pc-trigger'), label = get('.pc-trigger span'), panel = get('.pc-panel');
  const time = get('.pc-time'), duration = get('input'), durationLabel = get('.pc-duration');
  const modeButtons = container.querySelectorAll('[data-mode]');
  const toggle = get('.pc-toggle'), live = get('.pc-live');
  const reset = get('.pc-reset');
  let interval;

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Keep in-memory state. */ }
  }

  function elapsed() {
    return state.elapsed + (state.started === null ? 0 : Math.max(0, Date.now() - state.started));
  }

  function render() {
    const countdown = state.mode === 'countdown';
    let amount = elapsed();
    if (countdown && amount >= state.duration && state.started !== null) {
      state.elapsed = amount = state.duration;
      state.started = null;
      save();
    }
    const running = state.started !== null;
    const finished = countdown && amount >= state.duration;
    const value = format(countdown ? Math.max(0, state.duration - amount) : amount, countdown);
    label.textContent = finished ? 'Time’s up' : value;
    time.textContent = value;
    container.dataset.finished = String(finished);
    const status = finished ? 'Countdown complete.' : '';
    if (status !== live.textContent) live.textContent = status;
    trigger.setAttribute('aria-label', 'Practice timer, ' + (finished ? 'countdown complete' : value));
    for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.mode === state.mode));
    durationLabel.hidden = !countdown;
    duration.disabled = running || (amount > 0 && !finished);
    if (document.activeElement !== duration) duration.value = String(state.duration / 60_000);
    toggle.textContent = running ? 'Pause' : finished ? 'Start again' : amount ? 'Resume' : 'Start';
    reset.disabled = amount === 0 && !running;
    if (running && !interval) interval = setInterval(render, 200);
    if (!running && interval) { clearInterval(interval); interval = undefined; }
  }

  function update() { save(); render(); }
  function close(returnFocus) {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }
  trigger.onclick = () => {
    if (!panel.hidden) return close(true);
    render();
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    get('[data-mode="' + state.mode + '"]').focus();
  };
  for (const button of modeButtons) button.onclick = () => {
    if (button.dataset.mode === state.mode) return;
    state = { mode: button.dataset.mode, duration: state.duration, elapsed: 0, started: null };
    update();
  };
  duration.onchange = () => {
    if (duration.disabled || !duration.validity.valid) return;
    state.duration = duration.valueAsNumber * 60_000;
    state.elapsed = 0;
    update();
  };
  toggle.onclick = () => {
    if (state.started !== null) {
      state.elapsed = elapsed();
      state.started = null;
    } else {
      if (state.mode === 'countdown') {
        if (!duration.disabled && !duration.reportValidity()) return;
        if (state.elapsed >= state.duration) state.elapsed = 0;
      }
      state.started = Date.now();
    }
    update();
  };
  reset.onclick = () => { state.elapsed = 0; state.started = null; update(); };
  container.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { event.stopPropagation(); close(true); }
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !container.contains(event.target)) close(false);
  });
  container.addEventListener('focusout', event => {
    if (event.relatedTarget && !container.contains(event.relatedTarget)) close(false);
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) { state = restore(); render(); }
  });
  render();
}
