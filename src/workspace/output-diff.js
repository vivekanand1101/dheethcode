// Myers' shortest-edit search. Bound both the retained diagonals and the time
// spent looking for shared characters before treating a very different span as replaced.
const maxEdits = 512;
const maxComparisons = 2_000_000;
const segmenter = new Intl.Segmenter(undefined, {granularity: 'grapheme'});

function graphemes(text) {
  // Every ASCII character other than a CR/LF pair is its own grapheme.
  return /[^\x00-\x7f]|\r\n/.test(text) ? segmenter.segment(text) : null;
}

function align(expected, returned, add) {
  if (Math.abs(expected.length - returned.length) > maxEdits) return false;
  const middle = maxEdits + 1;
  const furthest = new Int32Array(2 * middle + 1);
  const trace = [];
  let comparisons = 0;
  for (let edits = 0; edits <= Math.min(maxEdits, expected.length + returned.length); edits++) {
    for (let k = -edits; k <= edits; k += 2) {
      const i = middle + k;
      const insert = k === -edits || (k !== edits && furthest[i - 1] < furthest[i + 1]);
      let x = insert ? furthest[i + 1] : furthest[i - 1] + 1;
      let y = x - k;
      while (x < expected.length && y < returned.length) {
        if (++comparisons > maxComparisons) return false;
        if (expected[x] !== returned[y]) break;
        x++;
        y++;
      }
      furthest[i] = x;
      if (x !== expected.length || y !== returned.length) continue;

      // Walk backwards across one edit and its following equal run at a time.
      const reversed = [];
      for (let d = edits; d > 0; d--) {
        const diagonal = x - y;
        const previous = trace[d - 1];
        const index = diagonal + d - 1;
        const inserted = diagonal === -d || (diagonal !== d && previous[index - 1] < previous[index + 1]);
        const lastX = previous[index + (inserted ? 1 : -1)];
        const lastY = lastX - (diagonal + (inserted ? 1 : -1));
        const start = lastX + (inserted ? 0 : 1);
        if (start < x) reversed.push(['equal', piece(expected, start, x)]);
        reversed.push(inserted ? ['insert', returned[lastY]] : ['delete', expected[lastX]]);
        x = lastX;
        y = lastY;
      }
      if (x) add('equal', piece(expected, 0, x));
      for (const [type, text] of reversed.reverse()) add(type, text);
      return true;
    }
    trace.push(furthest.slice(middle - edits, middle + edits + 1));
  }
  return false;
}

function piece(tokens, start, end) {
  return typeof tokens === 'string' ? tokens.slice(start, end) : tokens.slice(start, end).join('');
}

export function diffCharacters(expected, returned) {
  if (expected === returned) return expected ? [{type: 'equal', text: expected}] : [];
  const runs = [];
  function add(type, text) {
    if (!text) return;
    if (runs.at(-1)?.type === type) runs.at(-1).text += text;
    else runs.push({type, text});
  }

  let prefix = 0;
  const shorter = Math.min(expected.length, returned.length);
  while (prefix < shorter && expected.charCodeAt(prefix) === returned.charCodeAt(prefix)) prefix++;
  const before = graphemes(expected), after = graphemes(returned);
  // A shared UTF-16 prefix or suffix can end inside an emoji or a combining sequence.
  while (prefix) {
    const boundary = Math.min(before?.containing(prefix)?.index ?? prefix, after?.containing(prefix)?.index ?? prefix);
    if (boundary === prefix) break;
    prefix = boundary;
  }
  let suffix = 0;
  while (suffix < shorter - prefix &&
    expected.charCodeAt(expected.length - 1 - suffix) === returned.charCodeAt(returned.length - 1 - suffix)) suffix++;
  function remainder(segments, index) {
    const part = segments?.containing(index);
    return part && part.index < index ? part.index + part.segment.length - index : 0;
  }
  while (suffix) {
    const skip = Math.max(remainder(before, expected.length - suffix), remainder(after, returned.length - suffix));
    if (!skip) break;
    suffix -= skip;
  }

  add('equal', expected.slice(0, prefix));
  const left = expected.slice(prefix, expected.length - suffix);
  const right = returned.slice(prefix, returned.length - suffix);
  let matched = false;
  if (left && right && left.length + right.length <= maxComparisons) {
    const tokenize = text => {
      const segments = graphemes(text);
      return segments ? Array.from(segments, item => item.segment) : text;
    };
    matched = align(tokenize(left), tokenize(right), add);
  }
  if (!matched) {
    add('delete', left);
    add('insert', right);
  }
  add('equal', expected.slice(expected.length - suffix));
  return runs;
}
