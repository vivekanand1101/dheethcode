// Capture outside interactions before a control changes focus, removes its DOM, or stops bubbling.
export function installPopupDismissal(openPopups, close) {
  function dismissOutside(event) {
    const path = event.composedPath();
    for (const popup of openPopups()) {
      if (!path.includes(popup)) close(popup, false);
    }
  }
  document.addEventListener('pointerdown', dismissOutside, true);
  document.addEventListener('click', dismissOutside, true);
  document.addEventListener('focusin', dismissOutside, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const popup of openPopups()) {
      const returnFocus = event.composedPath().includes(popup);
      close(popup, returnFocus);
      if (returnFocus) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }, true);
}
