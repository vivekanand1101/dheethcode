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

app.whenReady().then(() => {
  // A stable origin keeps drafts and activity when the .app bundle moves.
  protocol.handle('practice', async request => {
    if (request.url !== 'practice://local/') return new Response(null, { status: 404 });
    const html = await readFile(path.join(__dirname, 'workspace.html'));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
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
