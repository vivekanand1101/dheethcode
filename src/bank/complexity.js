import first from './complexity-a.js';
import middle from './complexity-b.js';
import last from './complexity-c.js';

const approaches = {...first, ...middle, ...last};

export function complexityFor(number) {
  const [approach, time, notes] = approaches[number];
  return {approach, time, notes};
}
