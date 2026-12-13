// Electron main process: window, local files (.auditflow), settings, PDF/print, auto-update.
import { app, BrowserWindow, dialog, ipcMain, shell, Menu } from 'electron';
import { autoUpdater } from 'electron-updater';
import { promises as fs } from 'node:fs';
import path from 'node:path';

let win: BrowserWindow | null = null;
const userDir = () => app.getPath('userData');
const settingsPath = () => path.join(userDir(), 'settings.json');
const autosavePath = () => path.join(userDir(), 'autosave.auditflow');
const FILTERS = [{ name: 'Audit Flow report', extensions: ['auditflow'] }];

async function readJSON<T>(file: string, fallback: T): Promise<T> {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) as T; } catch { return fallback; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700,
    title: 'Audit Flow', backgroundColor: '#F3F4F6', show: false,
    // The navy bar in the app is the window's title bar; Windows draws its buttons on top of it.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#1E3A5F', symbolColor: '#FFFFFF', height: 38 },
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => { win?.maximize(); win?.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

// A file passed on the command line (double-clicked .auditflow file).
const argFile = () => process.argv.find((a) => a.toLowerCase().endsWith('.auditflow'));

// ---------- Files ----------
ipcMain.handle('file:open', async (_e, filePath?: string) => {
  let target = filePath;
  if (!target) {
    const r = await dialog.showOpenDialog(win!, { filters: FILTERS, properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return null;
    target = r.filePaths[0];
  }
  const text = await fs.readFile(target, 'utf8');
  app.addRecentDocument(target);
  return { path: target, data: JSON.parse(text) };
});

ipcMain.handle('file:save', async (_e, args: { data: unknown; path?: string; suggestedName?: string }) => {
  let target = args.path;
  if (!target) {
    const r = await dialog.showSaveDialog(win!, { filters: FILTERS, defaultPath: args.suggestedName || 'Audit.auditflow' });
    if (r.canceled || !r.filePath) return null;
    target = r.filePath;
  }
  await fs.writeFile(target, JSON.stringify(args.data, null, 2), 'utf8');
  app.addRecentDocument(target);
  return { path: target };
});

ipcMain.handle('file:initial', async () => {
  const f = argFile();
  if (!f) return null;
  try { return { path: f, data: JSON.parse(await fs.readFile(f, 'utf8')) }; } catch { return null; }
});

ipcMain.handle('autosave:write', async (_e, data: unknown) => {
  await fs.mkdir(userDir(), { recursive: true });
  await fs.writeFile(autosavePath(), JSON.stringify(data), 'utf8');
  return true;
});
ipcMain.handle('autosave:read', async () => readJSON(autosavePath(), null));

// ---------- Settings ----------
ipcMain.handle('settings:read', async () => readJSON(settingsPath(), null));
ipcMain.handle('settings:write', async (_e, s: { autoUpdate?: boolean }) => {
  await fs.mkdir(userDir(), { recursive: true });
  await fs.writeFile(settingsPath(), JSON.stringify(s, null, 2), 'utf8');
  autoUpdater.autoDownload = s.autoUpdate !== false;
  return true;
});

// ---------- Output ----------
ipcMain.handle('export:pdf', async (_e, suggestedName: string) => {
  const r = await dialog.showSaveDialog(win!, { defaultPath: suggestedName, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePath) return null;
  const pdf = await win!.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'none' } });
  await fs.writeFile(r.filePath, pdf);
  shell.openPath(r.filePath);
  return { path: r.filePath };
});

ipcMain.handle('export:bytes', async (_e, args: { bytes: ArrayBuffer; suggestedName: string; ext: string; label: string }) => {
  const r = await dialog.showSaveDialog(win!, { defaultPath: args.suggestedName, filters: [{ name: args.label, extensions: [args.ext] }] });
  if (r.canceled || !r.filePath) return null;
  await fs.writeFile(r.filePath, Buffer.from(args.bytes));
  shell.openPath(r.filePath);
  return { path: r.filePath };
});

ipcMain.handle('print', async () => new Promise((resolve) => {
  win!.webContents.print({ printBackground: true, pageSize: 'A4' }, (ok) => resolve(ok));
}));

ipcMain.handle('app:version', () => app.getVersion());

// ---------- Updates ----------
// Releases are published to GitHub. When online and automatic updates are on, new versions download
// in the background and install when the app closes (or straight away if the user clicks Restart).
const send = (channel: string, payload?: unknown) => win?.webContents.send(channel, payload);
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.on('checking-for-update', () => send('update:status', { state: 'checking' }));
autoUpdater.on('update-available', (i) => send('update:status', { state: 'available', version: i.version }));
autoUpdater.on('update-not-available', () => send('update:status', { state: 'none' }));
autoUpdater.on('download-progress', (p) => send('update:status', { state: 'downloading', percent: Math.round(p.percent) }));
autoUpdater.on('update-downloaded', (i) => send('update:status', { state: 'ready', version: i.version }));
autoUpdater.on('error', (err) => send('update:status', { state: 'error', message: String(err?.message || err) }));

ipcMain.handle('update:check', async () => {
  if (!app.isPackaged) { send('update:status', { state: 'dev' }); return null; }
  try { await autoUpdater.checkForUpdates(); } catch (err) { send('update:status', { state: 'error', message: String(err) }); }
  return null;
});
ipcMain.handle('update:download', async () => { try { await autoUpdater.downloadUpdate(); } catch (err) { send('update:status', { state: 'error', message: String(err) }); } });
ipcMain.handle('update:install', () => autoUpdater.quitAndInstall(false, true));

app.whenReady().then(async () => {
  const s = await readJSON<{ autoUpdate?: boolean }>(settingsPath(), {});
  autoUpdater.autoDownload = s.autoUpdate !== false;
  createWindow();
  // Quiet check at start-up; fails silently when offline.
  if (app.isPackaged && s.autoUpdate !== false) setTimeout(() => autoUpdater.checkForUpdates().catch(() => undefined), 8000);
});

app.on('window-all-closed', () => app.quit());
