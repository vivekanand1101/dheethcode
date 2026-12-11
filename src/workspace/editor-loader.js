import { el } from '../shared/dom.js';
import { read, save } from '../shared/storage.js';
import { state } from './state.js';

/** Show the current problem in the editor, loading CodeMirror on first use. */
export function renderEditor() {
  if (state.editor) {
    state.editor.setProblem(state.problem);
    return;
  }
  if (state.editorLoading) return;
  el('save-status').textContent = 'Loading editor…';
  el('vim-toggle').disabled = true;
  el('run').disabled = el('submit').disabled = true;
  state.editorLoading = import('../editor/python-editor.js').then(({createEditor}) => {
    el('vim-toggle').disabled = false;
    state.editor = createEditor({read, save});
    state.editor.setProblem(state.problem);
    el('run').disabled = el('submit').disabled = false;
  }).catch(() => {
    state.editorLoading = undefined;
    el('save-status').textContent = 'Could not load the editor. Reopen this problem to retry.';
  });
}
