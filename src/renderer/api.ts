// Access to desktop features. Falls back to browser behaviour when run outside Electron (preview / tests).
import type { Audit, Settings } from './model';

export type UpdateStatus =
  | { state: 'idle' | 'checking' | 'none' | 'dev' }
  | { state: 'available' | 'ready'; version: string }
  | { state: 'downloading'; percent: number }
  | { state: 'error'; message: string };

interface Bridge {
  openFile(path?: string): Promise<{ path: string; data: Audit } | null>;
  saveFile(a: { data: unknown; path?: string; suggestedName?: string }): Promise<{ path: string } | null>;
  initialFile(): Promise<{ path: string; data: Audit } | null>;
  writeAutosave(d: unknown): Promise<boolean>;
  readAutosave(): Promise<Audit | null>;
  readSettings(): Promise<Settings | null>;
  writeSettings(s: Settings): Promise<boolean>;
  exportPdf(name: string): Promise<{ path: string } | null>;
  exportBytes(a: { bytes: ArrayBuffer; suggestedName: string; ext: string; label: string }): Promise<{ path: string } | null>;
  print(): Promise<boolean>;
  version(): Promise<string>;
  checkUpdates(): Promise<void>;
  downloadUpdate(): Promise<void>;
  installUpdate(): Promise<void>;
  onUpdate(cb: (s: UpdateStatus) => void): () => void;
}

const desktop = (window as unknown as { auditflow?: Bridge }).auditflow;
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
  async writeAutosave(d) { try { localStorage.setItem('af.autosave', JSON.stringify(d)); } catch { /* storage full or blocked */ } return true; },
  async readAutosave() { try { const t = localStorage.getItem('af.autosave'); return t ? JSON.parse(t) : null; } catch { return null; } },
  async readSettings() { try { const t = localStorage.getItem('af.settings'); return t ? JSON.parse(t) : null; } catch { return null; } },
  async writeSettings(s) { try { localStorage.setItem('af.settings', JSON.stringify(s)); } catch { /* ignore */ } return true; },
  async exportPdf() { window.print(); return null; },
  async exportBytes({ bytes, suggestedName }) { download(bytes, suggestedName, 'application/octet-stream'); return { path: suggestedName }; },
  async print() { window.print(); return true; },
  async version() { return '0.1.0 (preview)'; },
  async checkUpdates() { /* browser preview: no updates */ },
  async downloadUpdate() { /* no-op */ },
  async installUpdate() { /* no-op */ },
  onUpdate() { return () => undefined; },
};
