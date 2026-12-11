import { read, save as store } from '../shared/storage.js';

const storageKey = 'dheeth-geometry';
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

function readGeometry() {
  try {
    const saved = JSON.parse(read(storageKey));
    if (saved && typeof saved === 'object') {
      return Object.fromEntries(['left', 'top', 'width', 'height']
        .filter(key => Number.isFinite(saved[key]))
        .map(key => [key, saved[key]]));
    }
  } catch { /* The panel also works with storage disabled. */ }
  return {};
}

function viewport() {
  const view = window.visualViewport;
  return {
    left: view?.offsetLeft ?? 0,
    top: view?.offsetTop ?? 0,
    width: view?.width ?? document.documentElement.clientWidth,
    height: view?.height ?? document.documentElement.clientHeight,
  };
}

export function positionChat(panel, handle, grip) {
  const geometry = readGeometry();

  function layout() {
    const view = viewport();
    const gap = view.width <= 480 ? 8 : 16;
    const width = geometry.width ?? Math.min(424, view.width - gap * 2);
    const height = geometry.height ?? Math.min(320, view.height - gap * 2);
    panel.style.setProperty('--chat-width', clamp(width, Math.min(280, view.width), view.width) + 'px');
    panel.style.setProperty('--chat-height', clamp(height, Math.min(200, view.height), view.height) + 'px');

    // The collapsed composer has its own intrinsic height.
    const rect = panel.getBoundingClientRect();
    const right = view.left + view.width - rect.width;
    const bottom = view.top + view.height - rect.height;
    panel.style.left = clamp(geometry.left ?? right - gap, view.left, right) + 'px';
    panel.style.top = clamp(geometry.top ?? bottom - gap, view.top, bottom) + 'px';
  }

  function save() {
    store(storageKey, JSON.stringify(geometry)); // Keeps the in-memory geometry if this fails.
  }

  function change(resize, rect, dx, dy) {
    const view = viewport();
    if (resize) {
      const availableWidth = view.left + view.width - rect.left;
      const availableHeight = view.top + view.height - rect.top;
      geometry.width = clamp(rect.width + dx, Math.min(280, availableWidth), availableWidth);
      geometry.height = clamp(rect.height + dy, Math.min(200, availableHeight), availableHeight);
    }
    geometry.left = rect.left + (resize ? 0 : dx);
    geometry.top = rect.top + (resize ? 0 : dy);
    layout();
    // Store the clamped coordinates, so dragging past an edge ends at that edge.
    geometry.left = parseFloat(panel.style.left);
    geometry.top = parseFloat(panel.style.top);
  }

  function bind(control, resize) {
    let start;
    control.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || start) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY, rect: panel.getBoundingClientRect() };
      control.setPointerCapture(event.pointerId);
    });
    control.addEventListener('pointermove', event => {
      if (start?.id !== event.pointerId) return;
      change(resize, start.rect, event.clientX - start.x, event.clientY - start.y);
    });
    control.addEventListener('lostpointercapture', event => {
      if (start?.id !== event.pointerId) return;
      start = undefined;
      save();
    });
    control.addEventListener('keydown', event => {
      const step = event.shiftKey ? 64 : 16;
      const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (!delta) return;
      event.preventDefault();
      change(resize, panel.getBoundingClientRect(), ...delta);
      save();
    });
  }

  bind(handle, false);
  bind(grip, true);
  new ResizeObserver(layout).observe(panel);
  window.addEventListener('resize', layout);
  window.visualViewport?.addEventListener('resize', layout);
  window.visualViewport?.addEventListener('scroll', layout);
  layout();
  return layout;
}
