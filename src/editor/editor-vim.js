import {Decoration, EditorView, ViewPlugin} from '@codemirror/view';
import {getCM, Vim, vim} from '@replit/codemirror-vim';

const lineMark = Decoration.line({class: 'cm-vim-selected-line'});

function selectedLines(view) {
  const {doc, selection} = view.state;
  const from = Math.max(selection.main.from, view.viewport.from);
  const to = Math.min(selection.main.to, view.viewport.to);
  const marks = [];
  if (from <= to) {
    const last = doc.lineAt(to).number;
    for (let n = doc.lineAt(from).number; n <= last; n++) marks.push(lineMark.range(doc.line(n).from));
  }
  return Decoration.set(marks);
}

function copyYank(view, text) {
  // A native copy event works on local HTTP origins as well as the offline Mac app.
  const document = view.dom.ownerDocument;
  let copied = false;
  function onCopy(event) {
    if (!event.clipboardData) return;
    event.clipboardData.setData('text/plain', text);
    event.preventDefault();
    event.stopImmediatePropagation();
    copied = true;
  }
  document.addEventListener('copy', onCopy, true);
  try {
    document.execCommand('copy');
  } finally {
    document.removeEventListener('copy', onCopy, true);
  }
  if (!copied) {
    const failed = () => { document.getElementById('save-status').textContent = 'System clipboard unavailable'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(failed);
    else failed();
  }
}

const visualLines = ViewPlugin.define(view => {
  const cm = getCM(view);
  const registers = Vim.getRegisterController();
  let lastYank = registers.getRegister('0');
  function syncYank() {
    // Vim replaces register 0 on each unnamed yank, even when its text is identical.
    const next = registers.getRegister('0');
    if (next === lastYank) return;
    lastYank = next;
    copyYank(view, next.toString());
  }
  function setMode({mode, subMode}) {
    view.scrollDOM.classList.toggle('cm-vim-visual-line', mode === 'visual' && subMode === 'linewise');
  }
  cm.on('vim-keypress', syncYank);
  cm.on('vim-mode-change', setMode);
  return {
    decorations: selectedLines(view),
    update(update) {
      if (update.selectionSet || update.docChanged || update.viewportChanged) this.decorations = selectedLines(view);
    },
    destroy() {
      cm.off('vim-keypress', syncYank);
      cm.off('vim-mode-change', setMode);
      view.scrollDOM.classList.remove('cm-vim-visual-line');
    },
  };
}, {decorations: plugin => plugin.decorations});

export function vimBindings() {
  return [vim({status: true}), visualLines, EditorView.domEventHandlers({
    copy(event, view) {
      const state = getCM(view)?.state.vim;
      if (!state?.visualMode || !state.visualLine || !event.clipboardData) return false;
      // The Vim adapter selects through the last character. Linewise copies include its line break.
      const {from, to} = view.state.selection.main;
      event.clipboardData.setData('text/plain', view.state.sliceDoc(from, to) + '\n');
      return true;
    },
  })];
}
