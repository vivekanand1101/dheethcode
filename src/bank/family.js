// Each rule describes a legal input family and an answer derived from its structure.
// Small sizes vary the parameters. The final case exercises the stated larger size.
export const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const fill = (n, v) => Array(n).fill(v);
export const grid = (h, w, fn) => series(h, (r) => series(w, (c) => fn(r, c)));
export const triangle = (n) => (n * (n + 1)) / 2;
export const MOD = 1_000_000_007;
export function choose(n, k) {
  let result = 1;
  for (let i = 1; i <= Math.min(k, n - k); ++i) result = (result * (n - i + 1)) / i;
  return Math.round(result);
}
export function shuffled(items, seed) {
  const ret = [...items];
  for (let i = ret.length - 1; i > 0; --i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [ret[i], ret[j]] = [ret[j], ret[i]];
  }
  return ret;
}
export function familyCases(rule) {
  if (!rule) return [];
  const [label, limit, make, scaleTimeLimitMs] = rule;
  const seen = new Set(),
    cases = [];
  function add(n, a, seed, scale) {
    const [input, expected] = make(n, a, seed);
    const key = JSON.stringify(input);
    if (seen.has(key)) return;
    seen.add(key);
    cases.push({
      label: scale ? label + ' · scale ' + n : label + ' · variation ' + (cases.length + 1),
      input,
      expected,
      ...(scale && scaleTimeLimitMs ? { timeLimitMs: scaleTimeLimitMs } : {}),
    });
  }
  for (let i = 0; i < 48; i++)
    add(2 + (i % Math.min(17, limit - 1)), 1 + ((i * 7 + Math.floor(i / 17)) % 13), i + 1, false);
  // An intermediate input can separate growth rates before the largest case's wall timer fires.
  if (limit >= 128) add(4 * Math.round(Math.sqrt(16 * limit) / 4), 7, 217, false);
  add(limit, 7, 217, true);
  return cases;
}
