import { positionChat } from './dheeth-chat-position.js';
import './dheeth-chat.css';

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const phone = icon('<path d="M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a14 14 0 0 1-6-6l2-2z"/>');
const arrow = icon('<path d="M12 19V5m-6 6 6-6 6 6"/>');

export function mountDheethChat({ read, save }) {
  const chat = document.createElement('section');
  chat.className = 'dheeth-chat';
  chat.setAttribute('aria-label', 'Chat with Dheeth');
  chat.innerHTML = `
    <button class="dheeth-handle" type="button" aria-label="Move chat" title="Drag to move, or use the arrow keys">
      ${icon('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>')}
    </button>
    <div class="dheeth-identity"><strong>Dheeth</strong><small>Offline</small></div>
    <button class="dheeth-toggle" type="button" aria-controls="dheeth-thread">
      ${icon('<path d="m6 14 6-6 6 6"/>')}
    </button>
    <div id="dheeth-thread" class="dheeth-log" role="log" aria-label="Chat messages" tabindex="0"></div>
    <form class="dheeth-composer">
      <textarea rows="1" aria-label="Message Dheeth" placeholder="Ask Dheeth anything..." enterkeyhint="send"></textarea>
      <button type="button" disabled aria-label="Microphone unavailable" title="Microphone unavailable">
        ${icon('<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6"/>')}
      </button>
      <button class="dheeth-action" type="submit"></button>
    </form>
    <button class="dheeth-grip" type="button" aria-label="Resize chat" title="Drag to resize, or use the arrow keys">
      ${icon('<path d="m8 18 10-10m-4 10 4-4"/>')}
    </button>`;
  const form = chat.querySelector('form');
  const input = form.querySelector('textarea');
  const action = form.querySelector('.dheeth-action');
  const toggle = chat.querySelector('.dheeth-toggle');
  const log = chat.querySelector('.dheeth-log');
  const stateLabel = chat.querySelector('small');
  let messages = [];
  try {
    const history = JSON.parse(read('dheeth-messages'));
    if (Array.isArray(history)) messages = history.filter(message => typeof message === 'string');
  } catch { /* Ignore unreadable history and keep the composer usable. */ }

  function appendMessage(message) {
    const bubble = document.createElement('p');
    bubble.textContent = message;
    log.append(bubble);
  }

  function setExpanded(expanded) {
    chat.dataset.collapsed = String(!expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.title = expanded ? 'Collapse chat' : 'Expand chat';
    toggle.setAttribute('aria-label', toggle.title);
    log.hidden = !expanded;
    if (expanded) log.scrollTop = log.scrollHeight;
  }

  function updateComposer() {
    const empty = !input.value.trim();
    action.disabled = empty;
    action.innerHTML = empty ? phone : arrow;
    action.title = empty ? 'Voice calls unavailable' : 'Send message';
    action.setAttribute('aria-label', action.title);
  }

  input.value = read('dheeth-draft') ?? '';
  updateComposer();
  messages.forEach(appendMessage);
  document.body.append(chat);
  setExpanded(read('dheeth-expanded') === 'yes');
  const layout = positionChat(chat, chat.querySelector('.dheeth-handle'), chat.querySelector('.dheeth-grip'));
  log.scrollTop = log.scrollHeight;

  function expand(expanded) {
    setExpanded(expanded);
    layout();
    save('dheeth-expanded', expanded ? 'yes' : 'no');
  }
  toggle.addEventListener('click', () => expand(log.hidden));
  input.addEventListener('input', () => {
    updateComposer();
    save('dheeth-draft', input.value);
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!action.disabled && !event.repeat) form.requestSubmit();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    messages.push(message);
    appendMessage(message);
    stateLabel.textContent = save('dheeth-messages', JSON.stringify(messages)) ? 'Offline' : 'Offline · history could not be saved';
    input.value = '';
    save('dheeth-draft', '');
    updateComposer();
    expand(true);
    log.scrollTop = log.scrollHeight;
    input.focus({ preventScroll: true });
  });
}
