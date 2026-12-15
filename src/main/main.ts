// Electron main process: window, local files (.auditflow), settings, PDF/print, auto-update.
import { app, BrowserWindow, dialog, ipcMain, shell, Menu } from 'electron';
import { autoUpdater } from 'electron-updater';
import { PDFDocument } from 'pdf-lib';
import { promises as fs, writeFileSync, renameSync, copyFileSync, existsSync, mkdirSync, appendFileSync, statSync } from 'node:fs';
import path from 'node:path';

let win: BrowserWindow | null = null;

// ---------- Log file (userData/audit-flow.log) to diagnose start-up and update problems ----------
function log(msg: string) {
  try {
    const f = path.join(app.getPath('userData'), 'audit-flow.log');
    mkdirSync(path.dirname(f), { recursive: true });
    if (existsSync(f) && statSync(f).size > 1_000_000) renameSync(f, `${f}.old`);
    appendFileSync(f, `${new Date().toISOString()} v${app.getVersion()} ${msg}\n`);
  } catch { /* logging must never stop the app */ }
}
process.on('uncaughtException', (err) => log(`uncaught: ${err?.stack || err}`));
process.on('unhandledRejection', (err) => log(`unhandled: ${String((err as Error)?.stack || err)}`));

// Only one Audit Flow at a time: opening it again (for example while an update installs) brings the open window forward.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
}
const userDir = () => app.getPath('userData');
const settingsPath = () => path.join(userDir(), 'settings.json');
const autosavePath = () => path.join(userDir(), 'autosave.auditflow');
const recoveryDir = () => path.join(userDir(), 'recovery');
const SNAPSHOT_EVERY_MS = 3 * 60 * 1000; // a recovery snapshot at most every 3 minutes while editing
const KEEP_SNAPSHOTS = 30;
let lastSnapshot = 0;
let rendererDirty = false;
let closingConfirmed = false;

/** Write a file so that a sudden power cut never leaves it half-written: temp file, keep a backup, then rename. */
function writeSafely(file: string, text: string) {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, text, 'utf8');
  if (existsSync(file)) { try { copyFileSync(file, `${file}.bak`); } catch { /* backup is best effort */ } }
  renameSync(tmp, file);
}

async function snapshot(text: string) {
  const now = Date.now();
  if (now - lastSnapshot < SNAPSHOT_EVERY_MS) return;
  lastSnapshot = now;
  await fs.mkdir(recoveryDir(), { recursive: true });
  const stamp = new Date(now).toISOString().replace(/[:.]/g, '-');
  await fs.writeFile(path.join(recoveryDir(), `${stamp}.auditflow`), text, 'utf8');
  const all = (await fs.readdir(recoveryDir())).filter((f) => f.endsWith('.auditflow')).sort();
  for (const old of all.slice(0, Math.max(0, all.length - KEEP_SNAPSHOTS))) await fs.rm(path.join(recoveryDir(), old), { force: true });
}
const FILTERS = [{ name: 'Audit Flow report', extensions: ['auditflow'] }];
// White, so anything Chromium paints outside the report (PDF and print page margins) is white.
const WINDOW_BG = '#FFFFFF';

async function readJSON<T>(file: string, fallback: T): Promise<T> {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) as T; } catch { return fallback; }
}

/** Give keyboard focus back to the page (after native dialogs). */
function refocus() { setTimeout(() => { if (win && !win.isDestroyed()) { win.focus(); win.webContents.focus(); } }, 0); }

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700,
    title: 'Audit Flow', backgroundColor: WINDOW_BG, show: false,
    // The navy bar in the app is the window's title bar; Windows draws its buttons on top of it.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#1E3A5F', symbolColor: '#FFFFFF', height: 38 },
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => { win?.maximize(); win?.show(); });
  // Windows: after a native dialog the page can be left unable to take keyboard focus (no cursor in
  // clicked boxes). Hand focus back to the page whenever the window gets it.
  win.on('focus', () => { if (win && !win.isDestroyed()) win.webContents.focus(); });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  // Closing with unsaved changes: offer to save. The autosave is kept either way, so work can be recovered.
  win.on('close', (e) => {
    if (closingConfirmed || !rendererDirty) return;
    e.preventDefault();
    const choice = dialog.showMessageBoxSync(win!, {
      type: 'question', buttons: ['Save', 'Don’t save', 'Cancel'], defaultId: 0, cancelId: 2, noLink: true,
      title: 'Audit Flow', message: 'Save changes to this audit before closing?',
      detail: 'If you don’t save, your work is still kept by Audit Flow and offered next time you open it.',
    });
    refocus();
    if (choice === 0) win!.webContents.send('app:save-and-close');
    else if (choice === 1) { closingConfirmed = true; win!.close(); }
  });
}

// A file passed on the command line (double-clicked .auditflow file).
const argFile = () => process.argv.find((a) => a.toLowerCase().endsWith('.auditflow'));

// ---------- Files ----------
ipcMain.handle('file:open', async (_e, filePath?: string) => {
  let target = filePath;
  if (!target) {
    const r = await dialog.showOpenDialog(win!, { filters: FILTERS, properties: ['openFile'] });
    refocus();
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
    refocus();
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

// Autosave: every change is written safely to the app's folder, with periodic recovery snapshots.
ipcMain.handle('autosave:write', async (_e, data: { dirty?: boolean }) => {
  const text = JSON.stringify({ ...data, savedAt: new Date().toISOString() });
  writeSafely(autosavePath(), text);
  rendererDirty = !!data?.dirty;
  if (data?.dirty) await snapshot(text);
  return true;
});
// Synchronous version used at the very last moment before the window closes.
ipcMain.on('autosave:write-sync', (e, data: { dirty?: boolean }) => {
  try { writeSafely(autosavePath(), JSON.stringify({ ...data, savedAt: new Date().toISOString() })); rendererDirty = !!data?.dirty; e.returnValue = true; }
  catch { e.returnValue = false; }
});
ipcMain.handle('autosave:read', async () => {
  const main = await readJSON(autosavePath(), null);
  return main ?? readJSON(`${autosavePath()}.bak`, null); // fall back to the backup if the last write was cut off
});
ipcMain.handle('state:dirty', (_e, dirty: boolean) => { rendererDirty = dirty; });
ipcMain.handle('app:close-now', () => { closingConfirmed = true; win?.close(); });

// Recovery history: snapshots taken while editing.
ipcMain.handle('recovery:list', async () => {
  try {
    const files = (await fs.readdir(recoveryDir())).filter((f) => f.endsWith('.auditflow')).sort().reverse();
    const out = [];
    for (const f of files) {
      const d = await readJSON<{ audit?: { meta?: { churchName?: string; refNo?: string }; findings?: unknown[] }; savedAt?: string } | null>(path.join(recoveryDir(), f), null);
      if (d?.audit) out.push({ id: f, savedAt: d.savedAt ?? '', church: d.audit.meta?.churchName ?? '', refNo: d.audit.meta?.refNo ?? '', findings: d.audit.findings?.length ?? 0 });
    }
    return out;
  } catch { return []; }
});
ipcMain.handle('recovery:read', async (_e, id: string) => {
  if (!/^[\w-]+\.auditflow$/.test(id)) return null;
  return readJSON(path.join(recoveryDir(), id), null);
});

// ---------- Settings ----------
ipcMain.handle('settings:read', async () => readJSON(settingsPath(), null));
ipcMain.handle('settings:write', async (_e, s: { autoUpdate?: boolean }) => {
  await fs.mkdir(userDir(), { recursive: true });
  await fs.writeFile(settingsPath(), JSON.stringify(s, null, 2), 'utf8');
  autoUpdater.autoDownload = s.autoUpdate !== false;
  return true;
});

// ---------- Output ----------
ipcMain.handle('export:pdf', async (_e, suggestedName: string, info?: { author?: string; title?: string }) => {
  const r = await dialog.showSaveDialog(win!, { defaultPath: suggestedName, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    refocus();
  if (r.canceled || !r.filePath) return null;
  // Page margins come from the report's print style (20 mm top and bottom on every page).
  // The margins are painted in the window's background colour, so make it white while exporting.
  win!.setBackgroundColor('#FFFFFF');
  let pdf: Buffer;
  try { pdf = await win!.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true }); }
  finally { win!.setBackgroundColor(WINDOW_BG); }
  // Write the auditor's name (File › My details) into the PDF's properties as its author.
  let bytes: Uint8Array = pdf;
  try {
    const doc = await PDFDocument.load(pdf);
    const author = info?.author?.trim() || 'Audit Flow';
    doc.setAuthor(author);
    doc.setTitle(info?.title || 'Audit Management Report');
    doc.setSubject('Audit Management Report — Central Uganda Conference');
    doc.setCreator('Audit Flow');
    doc.setProducer('Audit Flow');
    bytes = await doc.save();
  } catch { /* keep the plain PDF if properties cannot be set */ }
  await fs.writeFile(r.filePath, bytes);
  shell.openPath(r.filePath);
  return { path: r.filePath };
});

ipcMain.handle('export:bytes', async (_e, args: { bytes: ArrayBuffer; suggestedName: string; ext: string; label: string }) => {
  const r = await dialog.showSaveDialog(win!, { defaultPath: args.suggestedName, filters: [{ name: args.label, extensions: [args.ext] }] });
    refocus();
  if (r.canceled || !r.filePath) return null;
  await fs.writeFile(r.filePath, Buffer.from(args.bytes));
  shell.openPath(r.filePath);
  return { path: r.filePath };
});

ipcMain.handle('print', async () => new Promise((resolve) => {
  win!.setBackgroundColor('#FFFFFF');
  win!.webContents.print({ printBackground: true, pageSize: 'A4' }, (ok) => { win!.setBackgroundColor(WINDOW_BG); resolve(ok); });
}));

ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('app:open-data-folder', () => shell.openPath(userDir()));
ipcMain.handle('recovery:open-folder', async () => { await fs.mkdir(recoveryDir(), { recursive: true }); shell.openPath(recoveryDir()); });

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
autoUpdater.on('error', (err) => { log(`update error: ${err?.stack || err}`); send('update:status', { state: 'error', message: String(err?.message || err) }); });
autoUpdater.on('update-downloaded', (i) => log(`update downloaded: ${i.version}`));

ipcMain.handle('update:check', async () => {
  if (!app.isPackaged) { send('update:status', { state: 'dev' }); return null; }
  try { await autoUpdater.checkForUpdates(); } catch (err) { send('update:status', { state: 'error', message: String(err) }); }
  return null;
});
ipcMain.handle('update:download', async () => { try { await autoUpdater.downloadUpdate(); } catch (err) { send('update:status', { state: 'error', message: String(err) }); } });
// Restart to finish: work is already autosaved, so skip the "Save changes?" prompt (it would hold up the installer),
// then install silently and reopen Audit Flow by itself.
ipcMain.handle('update:install', () => {
  log('installing update (user clicked Restart)');
  closingConfirmed = true;
  setImmediate(() => autoUpdater.quitAndInstall(true, true));
});
// An update that installs when the app is closed normally must not be held up by the prompt either.
app.on('before-quit', () => log('quitting'));

app.whenReady().then(async () => {
  log('start');
  const s = await readJSON<{ autoUpdate?: boolean }>(settingsPath(), {});
  autoUpdater.autoDownload = s.autoUpdate !== false;
  createWindow();
  // Quiet check at start-up; fails silently when offline.
  if (app.isPackaged && s.autoUpdate !== false) setTimeout(() => autoUpdater.checkForUpdates().catch(() => undefined), 8000);
});

app.on('window-all-closed', () => app.quit());
