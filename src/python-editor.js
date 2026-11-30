import { basicSetup } from 'codemirror';
import { indentUnit } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { EditorView, keymap } from '@codemirror/view';
import { Compartment, EditorState } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import './vim.css';

const el = id => document.getElementById(id);

export function createEditor({read, save}) {
  let editor;
  let vimEnabled = read('vim-enabled') === 'yes';
  const vimBindings = new Compartment();
  let vim;
  let vimLoading;
  function vimExtension() {
    if (!vimEnabled) return [];
    return vim ? vim({status: true}) : EditorState.readOnly.of(true);
  }

  async function loadVim() {
    const toggle = el('vim-toggle');
    toggle.disabled = true;
    toggle.textContent = 'Loading Vim…';
    try {
      vimLoading ??= import('@replit/codemirror-vim');
      ({vim} = await vimLoading);
    } catch {
      vimLoading = undefined;
      vimEnabled = false;
      save('vim-enabled', 'no');
      toggle.setAttribute('aria-pressed', 'false');
      el('save-status').textContent = 'Could not load Vim bindings';
    } finally {
      toggle.disabled = false;
      toggle.textContent = 'Vim';
      editor.dispatch({effects: vimBindings.reconfigure(vimExtension())});
    }
  }

  function cursorLabel(state) {
    const pos = state.selection.main.head;
    const line = state.doc.lineAt(pos);
    el('cursor').textContent = 'Ln ' + line.number + ', Col ' + (pos - line.from + 1);
  }

  function setProblem(problem) {
    const code = read('draft:' + problem.id) ?? problem.starter;
    const state = EditorState.create({
      doc: code,
      extensions: [
        vimBindings.of(vimExtension()), basicSetup, python(), indentUnit.of('    '), EditorState.tabSize.of(4), keymap.of([indentWithTab]),
        EditorView.contentAttributes.of({'aria-label': 'Python solution', spellcheck: 'false'}),
        EditorView.updateListener.of(update => {
          if (update.selectionSet || update.docChanged) cursorLabel(update.state);
          if (update.docChanged) {
            const saved = save('draft:' + problem.id, update.state.doc.toString());
            el('save-status').textContent = saved ? 'Draft saved' : 'Draft in memory';
          }
        }),
      ],
    });
    if (editor) editor.setState(state);
    else editor = new EditorView({state, parent: el('editor')});
    el('vim-toggle').setAttribute('aria-pressed', String(vimEnabled));
    if (vimEnabled && !vim) void loadVim();
    cursorLabel(state);
    el('save-status').textContent = read('draft:' + problem.id) === null ? '' : 'Draft saved';
  }

  el('vim-toggle').addEventListener('click', () => {
    vimEnabled = !vimEnabled;
    save('vim-enabled', vimEnabled ? 'yes' : 'no');
    el('vim-toggle').setAttribute('aria-pressed', String(vimEnabled));
    editor.dispatch({effects: vimBindings.reconfigure(vimExtension())});
    if (vimEnabled && !vim) void loadVim();
    editor.focus();
  });
  return {
    setProblem,
    code: () => editor.state.doc.toString(),
    measure: () => editor.requestMeasure(),
  };
}
