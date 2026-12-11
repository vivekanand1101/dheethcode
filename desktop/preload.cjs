const { contextBridge, ipcRenderer } = require('electron');

// Calls are synchronous so the page's read/save API keeps its shape and a
// save reports whether the data actually reached the file.
function call(channel, ...args) {
  const reply = ipcRenderer.sendSync(channel, ...args);
  if (reply?.error) throw new Error(reply.error);
  return reply?.value;
}

contextBridge.exposeInMainWorld('dheethStore', {
  load: () => call('store:load'),
  set: (key, value) => call('store:set', key, value),
  remove: key => call('store:remove', key),
  importLegacy: entries => call('store:import-legacy', entries),
});
