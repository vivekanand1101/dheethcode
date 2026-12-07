import { basicSetup } from 'codemirror';
import { closeCompletion } from '@codemirror/autocomplete';
import { defaultHighlightStyle, indentUnit } from '@codemirror/language';
import { python, pythonLanguage } from '@codemirror/lang-python';
import { highlightCode } from '@lezer/highlight';
import { EditorView, keymap } from '@codemirror/view';
import { Compartment, EditorState } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import './vim.css';

const el = id => document.getElementById(id);

export function highlightSource(block, source) {
  const fragment = document.createDocumentFragment();
  highlightCode(source, pythonLanguage.parser.parse(source), defaultHighlightStyle, (text, classes) => {
    if (classes) {
      const token = document.createElement('span');
      token.className = classes;
      token.textContent = text;
      fragment.append(token);
    } else {
      fragment.append(text);
    }
  }, () => fragment.append('\n'));
  block.replaceChildren(fragment);
}

export function createEditor({read, save}) {
  let editor;
  let vimEnabled = read('vim-enabled') === 'yes';
  const vimBindings = new Compartment();
  let vim;
  let vimLoading;
  function vimExtension() {
    if (!vimEnabled) return [];
    return vim ? vim() : EditorState.readOnly.of(true);
  }

  async function loadVim() {
    const toggle = el('vim-toggle');
    toggle.disabled = true;
    toggle.textContent = 'Loading Vim…';
    try {
      vimLoading ??= import('./editor-vim.js');
      ({vimBindings: vim} = await vimLoading);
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
        EditorView.contentAttributes.of({
          'aria-label': 'Python solution', 'aria-describedby': 'editor-help', tabindex: '0',
          autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', translate: 'no',
        }),
        EditorView.domEventObservers({
          keydown(event, view) {
            // Vim handles Escape before CodeMirror's normal escape-then-tab behavior.
            if (vimEnabled && event.key === 'Escape') view.setTabFocusMode(2000);
          },
        }),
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

  document.addEventListener('pointerdown', event => {
    if (editor && !event.target.closest?.('.cm-tooltip-autocomplete, .cm-completionInfo')) closeCompletion(editor);
  }, true);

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
    focusLine(number) {
      const line = editor.state.doc.line(Math.min(number, editor.state.doc.lines));
      editor.dispatch({selection: {anchor: line.from}, effects: EditorView.scrollIntoView(line.from, {y: 'center'})});
      editor.focus();
    },
    measure: () => editor.requestMeasure(),
  };
}
