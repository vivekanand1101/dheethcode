import './practice-clock.css';
import { installPopupDismissal } from '../shared/popup-dismissal.js';
import { read, remove, save as store } from '../shared/storage.js';

const legacyKey = 'clock-v1';
const keyFor = problemId => 'clock-v2:' + problemId;
const defaultDuration = 25 * 60_000;
function emptyState() {
  return { mode: 'stopwatch', duration: defaultDuration, elapsed: 0, started: null };
}

function readState(key) {
  try {
    const state = JSON.parse(read(key));
    if (state && ['stopwatch', 'countdown'].includes(state.mode) &&
        Number.isInteger(state.duration) && state.duration >= 60000 && state.duration <= 999 * 60000 &&
        Number.isFinite(state.elapsed) && state.elapsed >= 0 &&
        (state.started === null || Number.isFinite(state.started))) return state;
  } catch { /* The clock also works without persistent storage. */ }
  return null;
}

function format(milliseconds, roundUp) {
  const seconds = (roundUp ? Math.ceil : Math.floor)(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return (hours ? hours + ':' : '') + String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

export function initClock(container, initialProblemId) {
  let storageKey = keyFor(initialProblemId);
  const unsaved = new Map();
  let state = readState(storageKey);
  if (!state) {
    state = readState(legacyKey);
    if (state) {
      if (store(storageKey, JSON.stringify(state))) remove(legacyKey);
      else unsaved.set(storageKey, state);
    } else {
      state = emptyState();
    }
  }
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
    if (store(storageKey, JSON.stringify(state))) unsaved.delete(storageKey);
    else unsaved.set(storageKey, state);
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
  function pause() {
    if (state.started === null) return;
    const amount = elapsed();
    state.elapsed = state.mode === 'countdown' ? Math.min(amount, state.duration) : amount;
    state.started = null;
    update();
  }
  function selectProblem(problemId) {
    const nextKey = keyFor(problemId);
    if (nextKey === storageKey) return;
    pause();
    close(false);
    storageKey = nextKey;
    state = unsaved.get(storageKey) ?? readState(storageKey) ?? emptyState();
    render();
  }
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
    if (state.started !== null) return pause();
    if (state.mode === 'countdown') {
      if (!duration.disabled && !duration.reportValidity()) return;
      if (state.elapsed >= state.duration) state.elapsed = 0;
    }
    state.started = Date.now();
    update();
  };
  reset.onclick = () => { state.elapsed = 0; state.started = null; update(); };
  installPopupDismissal(() => panel.hidden ? [] : [container], (_, returnFocus) => close(returnFocus));
  window.addEventListener('storage', event => {
    // Another browser tab changed the clock. The desktop app has one window.
    if (event.storageArea !== localStorage) return;
    const key = event.key?.replace(/^practice-room:/, '') ?? null;
    if (key === null) unsaved.clear();
    else unsaved.delete(key);
    if (key === storageKey || key === null) {
      state = readState(storageKey) ?? emptyState();
      render();
    }
  });
  render();
  return { selectProblem, pause };
}
