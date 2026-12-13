// Safe bridge between the interface and the main process.
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('auditflow', {
  openFile: (path?: string) => ipcRenderer.invoke('file:open', path),
  saveFile: (args: { data: unknown; path?: string; suggestedName?: string }) => ipcRenderer.invoke('file:save', args),
  initialFile: () => ipcRenderer.invoke('file:initial'),
  writeAutosave: (data: unknown) => ipcRenderer.invoke('autosave:write', data),
  readAutosave: () => ipcRenderer.invoke('autosave:read'),
  writeAutosaveSync: (data: unknown) => ipcRenderer.sendSync('autosave:write-sync', data),
  setDirty: (dirty: boolean) => ipcRenderer.invoke('state:dirty', dirty),
  closeNow: () => ipcRenderer.invoke('app:close-now'),
  onSaveAndClose: (cb: () => void) => {
    const h = () => cb();
    ipcRenderer.on('app:save-and-close', h);
    return () => ipcRenderer.removeListener('app:save-and-close', h);
  },
  listRecovery: () => ipcRenderer.invoke('recovery:list'),
  readRecovery: (id: string) => ipcRenderer.invoke('recovery:read', id),
  openRecoveryFolder: () => ipcRenderer.invoke('recovery:open-folder'),
  openDataFolder: () => ipcRenderer.invoke('app:open-data-folder'),
  readSettings: () => ipcRenderer.invoke('settings:read'),
  writeSettings: (s: unknown) => ipcRenderer.invoke('settings:write', s),
  exportPdf: (name: string, info?: { author?: string; title?: string }) => ipcRenderer.invoke('export:pdf', name, info),
  exportBytes: (args: { bytes: ArrayBuffer; suggestedName: string; ext: string; label: string }) => ipcRenderer.invoke('export:bytes', args),
  print: () => ipcRenderer.invoke('print'),
  version: () => ipcRenderer.invoke('app:version'),
  checkUpdates: () => ipcRenderer.invoke('update:check'),
  downloadUpdate: () => ipcRenderer.invoke('update:download'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  onUpdate: (cb: (s: unknown) => void) => {
    const h = (_e: unknown, s: unknown) => cb(s);
    ipcRenderer.on('update:status', h);
    return () => ipcRenderer.removeListener('update:status', h);
  },
});
