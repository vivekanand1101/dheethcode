import {diffCharacters} from './output-diff.js';

function changedText(text, expected) {
  const mark = document.createElement(text ? 'mark' : 'span');
  mark.textContent = text;
  mark.className = text ? (expected ? 'diff-expected' : 'diff-returned') : 'diff-gap';
  mark.title = expected
    ? (text ? 'Expected text' : 'Extra text in Returned')
    : (text ? 'Different returned text' : 'Missing from Returned');
  if (!text) {
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', mark.title);
  }
  return mark;
}

function excerpt(text) {
  // Keep both ends of a long run so the characters on either side of each edit stay visible.
  const ends = 96;
  if (text.length <= ends * 2 + 1) return text;
  const head = text.slice(0, ends).replace(/[\uD800-\uDBFF]$/, '');
  const tail = text.slice(-ends).replace(/^[\uDC00-\uDFFF]/, '');
  return head + '…' + tail;
}

export function renderOutputDiff(expectedRow, returnedRow, expected, returned) {
  const sides = [expectedRow.querySelector('pre'), returnedRow.querySelector('pre')];
  const runs = diffCharacters(expected, returned);
  const canCollapse = Math.max(expected.length, returned.length) > 1600 &&
    runs.some(run => excerpt(run.text) !== run.text);

  function draw(collapsed) {
    for (const side of sides) side.replaceChildren();
    let i = 0;
    while (i < runs.length) {
      const run = runs[i];
      if (run.type === 'equal') {
        for (const side of sides) side.append(collapsed ? excerpt(run.text) : run.text);
        i++;
        continue;
      }
      let removed = '', added = '';
      while (i < runs.length && runs[i].type !== 'equal') {
        const change = runs[i++];
        if (change.type === 'delete') removed += change.text;
        else added += change.text;
      }
      sides[0].append(changedText(collapsed ? excerpt(removed) : removed, true));
      sides[1].append(changedText(collapsed ? excerpt(added) : added, false));
    }
  }
  draw(canCollapse);
  if (canCollapse) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'edit-case';
    function setExpanded(expanded) {
      toggle.textContent = expanded ? 'Show less' : 'Show full comparison';
      toggle.setAttribute('aria-expanded', String(expanded));
    }
    setExpanded(false);
    toggle.onclick = () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'false';
      draw(!expanded);
      setExpanded(expanded);
    };
    returnedRow.append(toggle);
  }
}
