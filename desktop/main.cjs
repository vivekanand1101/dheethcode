const { app, BrowserWindow, Menu, protocol } = require('electron');
const { mkdirSync } = require('node:fs');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

// Electron derives the default profile from productName. Keep the original
// profile and renderer origin so upgrades still see stored submissions and drafts.
if (!app.commandLine.hasSwitch('user-data-dir')) {
  const profile = path.join(app.getPath('appData'), 'Local Code');
  mkdirSync(profile, { recursive: true });
  app.setPath('userData', profile);
  app.setPath('sessionData', profile);
}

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
    title: 'Local Code',
    webPreferences: { sandbox: true, nodeIntegration: false, contextIsolation: true },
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
