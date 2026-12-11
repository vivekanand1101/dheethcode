// One read/save API for practice data.
//
// In the desktop app the data lives in a SQLite file owned by the main process
// (window.dheethStore, see desktop/preload.cjs). Reads come from a copy loaded
// once at startup; every save goes to the file first and reports whether it
// arrived. The web and phone builds keep using this origin's localStorage.
const prefix = 'practice-room:';
const native = globalThis.dheethStore;

function legacyEntries() {
  const entries = {};
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key?.startsWith(prefix)) entries[key.slice(prefix.length)] = localStorage.getItem(key);
    }
  } catch { /* Nothing to import. */ }
  return entries;
}

function loadNative() {
  try {
    const { values, needsLegacyImport } = native.load();
    // The former localStorage copy is left in place as a backup.
    return new Map(Object.entries(needsLegacyImport ? native.importLegacy(legacyEntries()) : values));
  } catch (error) {
    console.error('Could not load practice data.', error);
    return new Map();
  }
}

const cache = native ? loadNative() : null;

export const storageLocation = native ? 'file' : 'browser';

export function read(key) {
  if (cache) return cache.get(key) ?? null;
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}

export function save(key, value) {
  const text = String(value);
  if (cache) {
    try {
      native.set(key, text);
      cache.set(key, text);
      return true;
    } catch (error) {
      console.error('Could not save ' + key, error);
      return false;
    }
  }
  try { localStorage.setItem(prefix + key, text); return true; } catch { return false; }
}

export function remove(key) {
  if (cache) {
    try {
      native.remove(key);
      cache.delete(key);
      return true;
    } catch (error) {
      console.error('Could not remove ' + key, error);
      return false;
    }
  }
  try { localStorage.removeItem(prefix + key); return true; } catch { return false; }
}
