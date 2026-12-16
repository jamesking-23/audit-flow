// Access to desktop features. Falls back to browser behaviour when run outside Electron (preview / tests).
import type { Audit, Settings } from './model';

export type UpdateStatus =
  | { state: 'idle' | 'checking' | 'none' | 'dev' }
  | { state: 'available' | 'ready'; version: string }
  | { state: 'downloading'; percent: number }
  | { state: 'error'; message: string };

export interface RecoveryItem { id: string; savedAt: string; church: string; refNo: string; findings: number }

interface Bridge {
  openFile(path?: string): Promise<{ path: string; data: Audit } | null>;
  saveFile(a: { data: unknown; path?: string; suggestedName?: string }): Promise<{ path: string } | null>;
  initialFile(): Promise<{ path: string; data: Audit } | null>;
  writeAutosave(d: unknown): Promise<boolean>;
  readAutosave(): Promise<Audit | null>;
  writeAutosaveSync(d: unknown): boolean;
  setDirty(dirty: boolean): Promise<void>;
  closeNow(): Promise<void>;
  onSaveAndClose(cb: () => void): () => void;
  listRecovery(): Promise<RecoveryItem[]>;
  readRecovery(id: string): Promise<{ audit: Audit; filePath?: string; savedAt?: string } | null>;
  openRecoveryFolder(): Promise<void>;
  openDataFolder(): Promise<void>;
  readSettings(): Promise<Settings | null>;
  writeSettings(s: Settings): Promise<boolean>;
  exportPdf(name: string, info?: { author?: string; title?: string }): Promise<{ path: string } | null>;
  exportBytes(a: { bytes: ArrayBuffer; suggestedName: string; ext: string; label: string }): Promise<{ path: string } | null>;
  print(): Promise<boolean>;
  version(): Promise<string>;
  checkUpdates(): Promise<void>;
  downloadUpdate(): Promise<void>;
  installUpdate(): Promise<void>;
  onUpdate(cb: (s: UpdateStatus) => void): () => void;
}

const desktop = (window as unknown as { auditflow?: Bridge }).auditflow;
// Browser preview: no real updates, but report a state so the Updates page does not wait forever.
const previewListeners = new Set<(s: UpdateStatus) => void>();
(window as unknown as { __afUpdate?: (s: UpdateStatus) => void }).__afUpdate = (st) => previewListeners.forEach((l) => l(st));
export const isDesktop = !!desktop;

function download(bytes: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const pickFile = () => new Promise<File | null>((resolve) => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.auditflow,application/json';
  input.onchange = () => resolve(input.files?.[0] ?? null);
  input.click();
});

export const api: Bridge = desktop ?? {
  async openFile() {
    const f = await pickFile();
    return f ? { path: f.name, data: JSON.parse(await f.text()) } : null;
  },
  async saveFile({ data, suggestedName }) {
    const name = suggestedName || 'Audit.auditflow';
    download(JSON.stringify(data, null, 2), name, 'application/json');
    return { path: name };
  },
  async initialFile() { return null; },
  async writeAutosave(d) {
    try {
      const rec = { ...(d as { dirty?: boolean; audit: Audit }), savedAt: new Date().toISOString() };
      localStorage.setItem('af.autosave', JSON.stringify(rec));
      if (rec.dirty) {
        const list = JSON.parse(localStorage.getItem('af.recovery') || '[]') as { id: string; savedAt: string }[];
        if (!list[0] || Date.now() - Date.parse(list[0].savedAt) > 180000) {
          localStorage.setItem('af.recovery', JSON.stringify([{ id: rec.savedAt, ...rec }, ...list].slice(0, 10)));
        }
      }
    } catch { /* storage full or blocked */ }
    return true;
  },
  async readAutosave() { try { const t = localStorage.getItem('af.autosave'); return t ? JSON.parse(t) : null; } catch { return null; } },
  writeAutosaveSync(d) { try { localStorage.setItem('af.autosave', JSON.stringify({ ...(d as object), savedAt: new Date().toISOString() })); return true; } catch { return false; } },
  async setDirty() { /* browser preview */ },
  async closeNow() { /* browser preview */ },
  onSaveAndClose() { return () => undefined; },
  async listRecovery() {
    try { return (JSON.parse(localStorage.getItem('af.recovery') || '[]') as { id: string; savedAt: string; audit: Audit }[])
      .map((r) => ({ id: r.id, savedAt: r.savedAt, church: r.audit.meta.churchName, refNo: r.audit.meta.refNo, findings: r.audit.findings.length })); } catch { return []; }
  },
  async readRecovery(id) {
    try { return (JSON.parse(localStorage.getItem('af.recovery') || '[]') as { id: string; audit: Audit; savedAt: string }[]).find((r) => r.id === id) ?? null; } catch { return null; }
  },
  async openRecoveryFolder() { /* browser preview */ },
  async openDataFolder() { /* browser preview */ },
  async readSettings() { try { const t = localStorage.getItem('af.settings'); return t ? JSON.parse(t) : null; } catch { return null; } },
  async writeSettings(s) { try { localStorage.setItem('af.settings', JSON.stringify(s)); } catch { /* ignore */ } return true; },
  async exportPdf() { window.print(); return null; },
  async exportBytes({ bytes, suggestedName }) { download(bytes, suggestedName, 'application/octet-stream'); return { path: suggestedName }; },
  async print() { window.print(); return true; },
  async version() { return '0.1.10 (preview)'; },
  async checkUpdates() {
    previewListeners.forEach((l) => l({ state: 'checking' }));
    setTimeout(() => previewListeners.forEach((l) => l({ state: 'dev' })), 900);
  },
  async downloadUpdate() { /* no-op */ },
  async installUpdate() { /* no-op */ },
  onUpdate(cb) { previewListeners.add(cb); return () => { previewListeners.delete(cb); }; },
};
