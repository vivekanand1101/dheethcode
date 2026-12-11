const { app, BrowserWindow, Menu, dialog, ipcMain, protocol } = require('electron');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { openStore } = require('./store.cjs');

let store;

// Every reply is {value} or {error}; the preload turns an error into an exception.
function handle(channel, work) {
  ipcMain.on(channel, (event, ...args) => {
    if (event.senderFrame?.url !== 'practice://local/') {
      event.returnValue = { error: 'Storage is only available to the practice page.' };
      return;
    }
    try {
      event.returnValue = { value: work(...args) };
    } catch (error) {
      console.error(channel, error);
      event.returnValue = { error: error.message || String(error) };
    }
  });
}

handle('store:load', () => ({ values: store.snapshot(), needsLegacyImport: store.needsLegacyImport() }));
handle('store:set', (key, value) => { store.set(key, value); });
handle('store:remove', key => { store.remove(key); });
handle('store:import-legacy', entries => {
  store.importLegacy(entries);
  return store.snapshot();
});

protocol.registerSchemesAsPrivileged([{
  scheme: 'practice',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
}]);

function createWindow() {
  const window = new BrowserWindow({
    fullscreen: true,
    width: 1390,
    height: 900,
    minWidth: 760,
    minHeight: 540,
    backgroundColor: '#f4f4f4',
    title: 'dheethcode',
    webPreferences: {
      sandbox: true, nodeIntegration: false, contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== 'practice://local/') event.preventDefault();
  });
  window.loadURL('practice://local/');
}

const assetTypes = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.zip': 'application/zip', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json',
};

app.whenReady().then(() => {
  const file = path.join(app.getPath('userData'), 'dheethcode.sqlite');
  try {
    store = openStore(file);
  } catch (error) {
    dialog.showErrorBox('dheethcode could not open your practice data', `${file}\n\n${error.message}`);
    app.exit(1);
    return;
  }
  // Serve the local build under the same origin as the single-file release.
  protocol.handle('practice', async request => {
    const { host, pathname } = new URL(request.url);
    if (host !== 'local') return new Response(null, { status: 404 });
    const asset = /^\/assets\/([\w.-]+)$/.exec(pathname);
    const type = asset && assetTypes[path.extname(asset[1])];
    if (pathname !== '/' && !type) return new Response(null, { status: 404 });
    const file = type ? path.join(__dirname, 'assets', asset[1]) : path.join(__dirname, 'workspace.html');
    try {
      return new Response(await readFile(file), { headers: { 'Content-Type': type || 'text/html; charset=utf-8' } });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return new Response(null, { status: 404 });
    }
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' }, { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
  ]));
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => store?.close());
