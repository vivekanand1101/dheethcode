// Every saved value shares one prefix so the profile can be found and cleared as a unit.
const storagePrefix = 'practice-room:';

export function read(key) {
  try { return localStorage.getItem(storagePrefix + key); } catch { return null; }
}

export function save(key, value) {
  try { localStorage.setItem(storagePrefix + key, value); return true; } catch { return false; }
}
