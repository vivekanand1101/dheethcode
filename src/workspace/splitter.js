import { el } from '../shared/dom.js';
import { read, save } from '../shared/storage.js';

/** Make a separator resize its parent by pointer or keyboard, remembering the size. */
export function setupSplitter(id, parentSelector, variable, vertical) {
  const bar = el(id);
  const parent = document.querySelector(parentSelector);
  const min = Number(bar.getAttribute('aria-valuemin'));
  const max = Number(bar.getAttribute('aria-valuemax'));
  function setSize(value) {
    const size = Math.round(Math.max(min, Math.min(max, value)));
    parent.style.setProperty(variable, size + '%');
    bar.setAttribute('aria-valuenow', String(size));
    bar.setAttribute('aria-valuetext', size + '%');
  }
  const initial = Number(read(id));
  if (initial >= min && initial <= max) setSize(initial);
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener('pointermove', event => {
    if (!bar.hasPointerCapture(event.pointerId)) return;
    const rect = parent.getBoundingClientRect();
    setSize(vertical ? 100 * (event.clientX - rect.left) / rect.width : 100 * (event.clientY - rect.top) / rect.height);
  });
  bar.addEventListener('lostpointercapture', () => save(id, bar.getAttribute('aria-valuenow')));
  bar.addEventListener('keydown', event => {
    const keys = vertical ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (![...keys, 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') setSize(min);
    else if (event.key === 'End') setSize(max);
    else setSize(Number(bar.getAttribute('aria-valuenow')) + (event.key === keys[0] ? -2 : 2));
    save(id, bar.getAttribute('aria-valuenow'));
  });
}
