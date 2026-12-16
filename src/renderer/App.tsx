// Audit Flow application shell: title bar, ribbon, File panel, section outline, editor and live A4 preview.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, isDesktop, type UpdateStatus, type RecoveryItem } from './api';
import { blankAudit, sectionStatus, findBrackets, clean, DEFAULT_SETTINGS, findingsView, patchFinding, newKeyObservation, migrate, isOn, type Audit, type Settings, type Finding, type SectionKey } from './model';
import { sampleAudit } from './data/sample';
import { KEY_OBSERVATIONS, KEY_DETAILS } from './data/keyObservations';
import { Icon } from './components/Icon';
import { Report } from './components/Report';
import { Composer } from './components/Composer';
import { Section1, Section2, Section3, Section4, Section6, Section7, Section8 } from './components/Sections';
import { ContentsEditor, LetterEditor, SignoffEditor, TrustEditor, ClarificationEditor } from './components/ReportParts';
import { printPageCss } from './components/Report';
import { ask, ConfirmHost } from './components/confirm';
import { buildDocx } from './exportDocx';

/** Outline in the order of the CUC internal audit report. `st` = index into sectionStatus, `keys` = report parts. */
const SECTIONS: { id: string; label: string; kids: string[]; st: number | null; keys: SectionKey[] }[] = [
  { id: 'contents', label: 'Report contents', kids: [], st: null, keys: [] },
  { id: 's1', label: 'Report details', kids: ['Church and period', 'Addressee and introduction', 'Audit team and scope'], st: 0, keys: ['title', 'addressee', 'engagement', 'scope'] },
  { id: 's2', label: 'Findings', kids: [], st: 1, keys: ['findings'] },
  { id: 's5', label: 'Finding detail', kids: [], st: 4, keys: ['findings'] },
  { id: 's4', label: 'Trust funds', kids: [], st: null, keys: ['trust'] },
  { id: 's5c', label: 'Clarification', kids: [], st: null, keys: ['clarification'] },
  { id: 's9', label: 'Closing and sign-off', kids: [], st: null, keys: ['closing', 'signoff'] },
  { id: 's7', label: 'Tithe remittance', kids: [], st: 2, keys: ['tithe'] },
  { id: 's8', label: 'Checklists', kids: ['Internal controls', 'Compliance checklist'], st: 3, keys: ['controls', 'compliance'] },
  { id: 's10', label: 'Signatures and distribution', kids: [], st: 7, keys: ['signatures', 'distribution', 'verse'] },
];
const TABS = ['File', 'Home', 'Findings', 'Tables', 'Review', 'Export'] as const;
type FilePage = 'info' | 'new' | 'open' | 'save' | 'recover' | 'print' | 'export' | 'details' | 'updates' | 'about';

const boxIds = new WeakMap<Element, string>();
let boxSeq = 0;
/** A stable id for an input box, so typing in one box groups into one undo step. */
const lastInput: { el: Element | null; at: number } = { el: null, at: 0 };
if (typeof document !== 'undefined') document.addEventListener('input', (e) => {
  const ie = e as InputEvent;
  if (ie.inputType && !/^insertText|^deleteContent|^insertCompositionText/.test(ie.inputType)) return;
  lastInput.el = e.target as Element; lastInput.at = Date.now();
}, true);
const boxId = (el: Element) => { let id = boxIds.get(el); if (!id) { id = `b${++boxSeq}`; boxIds.set(el, id); } return id; };

export function App() {
  const [audit, setAudit] = useState<Audit>(() => blankAudit());
  const [filePath, setFilePath] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState(2);
  const [backstage, setBackstage] = useState<FilePage | null>(null);
  const [sec, setSec] = useState('s5');
  const [openSec, setOpenSec] = useState<string | null>('s5');
  const [current, setCurrent] = useState<string | null>(null);
  const [zoomSet, setZoom] = useState<number | null>(null);
  const [fit, setFit] = useState(100);
  const [showPreview, setShowPreview] = useState(true);
  const [toast, setToast] = useState('');
  const [review, setReview] = useState<string[] | null>(null);
  const [library, setLibrary] = useState(false);
  const [version, setVersion] = useState('');
  const [upd, setUpd] = useState<UpdateStatus>({ state: 'idle' });
  const [ready, setReady] = useState(false);
  const [recovered, setRecovered] = useState<string | null>(null);
  const latest = useRef({ audit, filePath, dirty });
  latest.current = { audit, filePath, dirty };
  (window as unknown as { __afLatest?: object }).__afLatest = latest.current;

  // ----- undo / redo: every change is a step; quick typing in one box joins into a single step -----
  const auditRef = useRef(audit);
  const hist = useRef<{ past: Audit[]; future: Audit[]; last: number; key: string }>({ past: [], future: [], last: 0, key: '' });
  const [, setHistTick] = useState(0);
  const update = useCallback((fn: (a: Audit) => Audit) => {
    const prev = auditRef.current;
    const next = fn(prev);
    if (next === prev) return;
    const h = hist.current;
    const now = Date.now();
    // Only keystrokes in a box group together; pastes, clears, buttons and dropdowns are steps of their own.
    const key = lastInput.el && now - lastInput.at < 100 ? boxId(lastInput.el) : '';
    // Typing in the same box within a second continues the same step.
    if (!(key && key === h.key && now - h.last < 1000 && h.past.length)) { h.past.push(prev); if (h.past.length > 300) h.past.shift(); }
    h.future = []; h.last = now; h.key = key;
    auditRef.current = next;
    setAudit(next); setDirty(true); setHistTick((t) => t + 1);
  }, []);
  /** Replace the whole audit (new, open, restore) and start a fresh undo history. */
  const loadAudit = useCallback((a: Audit) => {
    auditRef.current = a; hist.current = { past: [], future: [], last: 0, key: '' };
    setAudit(a); setHistTick((t) => t + 1);
  }, []);
  const undo = useCallback(() => {
    const h = hist.current; const prev = h.past.pop();
    if (!prev) return false;
    h.future.push(auditRef.current); h.key = ''; auditRef.current = prev;
    setAudit(prev); setDirty(true); setHistTick((t) => t + 1);
    return true;
  }, []);
  const redo = useCallback(() => {
    const h = hist.current; const next = h.future.pop();
    if (!next) return false;
    h.past.push(auditRef.current); h.key = ''; auditRef.current = next;
    setAudit(next); setDirty(true); setHistTick((t) => t + 1);
    return true;
  }, []);
  const say = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 2600); };

  // ----- start-up: settings, file passed on launch, or the last autosave -----
  useEffect(() => {
    (async () => {
      const s = { ...DEFAULT_SETTINGS, ...((await api.readSettings()) ?? {}) };
      setSettings(s);
      setVersion(await api.version());
      const initial = await api.initialFile();
      const saved = initial ? null : ((await api.readAutosave()) as unknown as { audit?: Audit; filePath?: string; dirty?: boolean; savedAt?: string } | null);
      if (initial) { loadAudit(migrate(initial.data)); setFilePath(initial.path); }
      else if (saved?.audit) {
        loadAudit(migrate(saved.audit)); setFilePath(saved.filePath ?? null);
        // Work that was never saved to a file is restored and flagged, so nothing is lost after a crash or power cut.
        if (saved.dirty) { setDirty(true); setRecovered(saved.savedAt ?? ''); }
      }
      else { loadAudit(blankAudit(s)); setBackstage('new'); }
      setReady(true);
    })();
    return api.onUpdate(setUpd);
  }, []);

  // Autosave every change to the app's own folder, so nothing is lost if the PC switches off.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => api.writeAutosave({ audit, filePath, dirty }), 400);
    return () => window.clearTimeout(t);
  }, [audit, filePath, dirty, ready]);

  // Tell the desktop app whether there are unsaved changes (it asks before closing), and save one last time on exit.
  useEffect(() => { if (ready) api.setDirty(dirty); }, [dirty, ready]);
  useEffect(() => {
    const flush = () => { if (ready) api.writeAutosaveSync(latest.current); };
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('beforeunload', flush); window.removeEventListener('pagehide', flush); };
  }, [ready]);

  // Check for updates whenever the PC comes back online (if automatic updates are on).
  useEffect(() => {
    const on = () => { if (settings.autoUpdate) api.checkUpdates(); };
    window.addEventListener('online', on);
    return () => window.removeEventListener('online', on);
  }, [settings.autoUpdate]);

  useEffect(() => {
    const ids = (audit.keyObservations ?? []).map((k) => k.id);
    if (!current && ids[0]) setCurrent(ids[0]);
    if (current && !ids.includes(current)) setCurrent(ids[0] ?? null);
  }, [audit.keyObservations, current]);

  // ----- file actions -----
  const suggested = (ext: string) => `${clean(audit.meta.churchName) || 'Audit'} ${clean(audit.meta.refNo)}`.trim().replace(/[^\w .-]/g, '') + ext;
  const save = async (as = false) => {
    const r = await api.saveFile({ data: audit, path: as ? undefined : filePath ?? undefined, suggestedName: suggested('.auditflow') });
    if (r) {
      setFilePath(r.path); setDirty(false); setRecovered(null); say('Saved'); setBackstage(null);
      await api.writeAutosave({ audit, filePath: r.path, dirty: false });
      await api.setDirty(false);
    }
    return !!r;
  };
  // "Save" chosen in the close prompt: save, then close.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => api.onSaveAndClose(async () => { if (await saveRef.current(false)) api.closeNow(); }), []);
  const restoreSnapshot = async (id: string) => {
    const r = await api.readRecovery(id);
    if (!r?.audit) return;
    if (dirty && !(await ask('Replace the current work with this earlier version? The current work is kept in the recovery history.', { ok: 'Restore' }))) return;
    await api.writeAutosaveSync({ audit, filePath, dirty: true });
    loadAudit(migrate(r.audit)); setFilePath(r.filePath ?? null); setDirty(true); setCurrent(null); setBackstage(null); setRecovered(null);
    say('Earlier version restored');
  };
  const openLastSaved = async () => {
    if (!filePath) return;
    if (!(await ask('Open the last saved file and set the recovered changes aside? They stay in File › Recover.', { ok: 'Open saved file' }))) return;
    const r = await api.openFile(filePath);
    if (r) { loadAudit(migrate(r.data)); setFilePath(r.path); setDirty(false); setRecovered(null); setCurrent(null); say('Last saved version opened'); }
  };
  const open = async () => {
    if (dirty && !(await ask('This audit has unsaved changes. Open another audit anyway? Your changes stay in File › Recover.', { ok: 'Open another' }))) return;
    const r = await api.openFile();
    if (r) { loadAudit(migrate(r.data)); setFilePath(r.path); setDirty(false); setCurrent(null); setBackstage(null); setSec('s1'); say('Opened'); }
  };
  const newBlank = async () => {
    if (dirty && !(await ask('This audit has unsaved changes. Start a new audit anyway? Your changes stay in File › Recover.', { ok: 'Start new audit' }))) return;
    loadAudit(blankAudit(settings)); setFilePath(null); setDirty(false); setCurrent(null); setSec('s1'); setOpenSec('s1'); setBackstage(null);
    if (settings.refPrefix) { const s = { ...settings, nextRefNo: settings.nextRefNo + 1 }; setSettings(s); api.writeSettings(s); }
  };
  const newSample = async () => {
    if (dirty && !(await ask('This audit has unsaved changes. Load the sample anyway? Your changes stay in File › Recover.', { ok: 'Load sample' }))) return;
    loadAudit(sampleAudit()); setFilePath(null); setDirty(true); setCurrent(null); setSec('s5'); setOpenSec('s5'); setBackstage(null); };
  const print = async () => { setBackstage(null); await new Promise((r) => setTimeout(r, 100)); await api.print(); };
  const pdf = async () => { setBackstage(null); await new Promise((r) => setTimeout(r, 100)); const r = await api.exportPdf(suggested('.pdf'), { author: settings.fullName, title: `Audit Management Report — ${clean(audit.meta.churchName) || 'Church'}${clean(audit.meta.refNo) ? ` (${clean(audit.meta.refNo)})` : ''}` }); if (r) say('PDF saved'); };
  const word = async () => {
    const bytes = await buildDocx(audit, settings.fullName, settings.footerText || 'SDA Church CUC Audit Service');
    const r = await api.exportBytes({ bytes, suggestedName: suggested('.docx'), ext: 'docx', label: 'Word document' });
    if (r) { say('Word document saved'); setBackstage(null); }
  };
  const saveSettings = async (s: Settings) => { setSettings(s); await api.writeSettings(s); say('Details saved'); };

  // ----- findings actions (each finding belongs to a 2.3 key observation) -----
  const view = useMemo(() => findingsView(audit), [audit]);
  const addObservation = (title = '') => {
    const k = newKeyObservation(title);
    update((a) => ({ ...a, keyObservations: [...(a.keyObservations ?? []), k] }));
    setCurrent(k.id); setSec('s2'); setOpenSec('s2');
    window.setTimeout(() => document.querySelector('.kob:last-of-type')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };
  const curIdx = view.findIndex((f) => f.id === current);
  const cur = view[curIdx];
  const patchCurrent = (patch: Partial<Finding>) => current && update((a) => patchFinding(a, current, patch));
  const moveCurrent = (d: number) => {
    if (curIdx < 0) return;
    const j = curIdx + d;
    if (j < 0 || j >= view.length) return;
    update((a) => { const ks = [...(a.keyObservations ?? [])]; [ks[curIdx], ks[j]] = [ks[j], ks[curIdx]]; return { ...a, keyObservations: ks }; });
  };
  const deleteCurrent = async () => {
    if (curIdx < 0) return;
    if (!(await ask(`Delete finding ${curIdx + 1}: ${cur.title || 'untitled'}? It is removed from the report.`, { ok: 'Delete', danger: true }))) return;
    update((a) => ({ ...a, keyObservations: (a.keyObservations ?? []).filter((k) => k.id !== current), findings: a.findings.filter((f) => f.id !== current) }));
  };
  const openFinding = (id: string) => { setCurrent(id); setSec('s5'); setOpenSec('s5'); };

  // ----- keyboard shortcuts -----
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
      if (document.querySelector('.confirm-box')) return;
      // Delete removes the open finding when nothing is being typed (asks first).
      if (!e.ctrlKey && e.key === 'Delete' && !typing && sec === 's5' && current && !document.querySelector('.sheet-table td.sel')) { e.preventDefault(); deleteCurrent(); return; }
      if (!e.ctrlKey) return;
      const key = e.key.toLowerCase();
      if ((key === 'z' && !e.shiftKey) || key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        const redoing = key === 'y' || e.shiftKey;
        if (!(redoing ? redo() : undo())) say(redoing ? 'Nothing to redo' : 'Nothing to undo');
        return;
      }
      if (key === 's') { e.preventDefault(); save(e.shiftKey); }
      else if (key === 'n') { e.preventDefault(); setBackstage('new'); }
      else if (key === 'o') { e.preventDefault(); open(); }
      else if (key === 'p') { e.preventDefault(); print(); }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  });

  const zoom = zoomSet ?? fit;
  const status = useMemo(() => sectionStatus(audit), [audit]);
  const counted = SECTIONS.filter((s) => s.st !== null && (s.keys.length === 0 || s.keys.some((k) => isOn(audit, k))));
  const pct = counted.length ? Math.round((counted.reduce((x, s) => x + status[s.st!], 0) / (counted.length * 2)) * 100) : 0;

  // ----- ribbon content -----
  type Btn = { icon: string; label: string; run: () => void; color?: string; on?: boolean; disabled?: boolean };
  const tableSection = ['s1', 's4', 's7', 's8', 's10'].includes(sec);
  const clickPaste = () => {
    const btn = document.querySelector<HTMLButtonElement>('.editor .table-tools .btn');
    if (btn) btn.click(); else say('Open a section with a table first (1, 3, 4, 6 or 8)');
  };
  const clickTool = (label: string) => {
    const btn = [...document.querySelectorAll<HTMLButtonElement>('.editor .table-tools .btn')].find((b) => b.textContent?.startsWith(label));
    if (btn) btn.click(); else say('Open a section with a table first');
  };
  const clickAddRow = () => clickTool('Add row');
  const groups: { name: string; btns: Btn[] }[][] = [
    [],
    [
      { name: 'Edit', btns: [
        { icon: 'undo', label: 'Undo', run: () => { if (!undo()) say('Nothing to undo'); }, disabled: !hist.current.past.length },
        { icon: 'redo', label: 'Redo', run: () => { if (!redo()) say('Nothing to redo'); }, disabled: !hist.current.future.length },
      ] },
      { name: 'Clipboard', btns: [{ icon: 'grid', label: 'From Excel', run: clickPaste, disabled: !tableSection && sec !== 's5' }] },
      { name: 'Report', btns: [{ icon: 'check', label: 'Contents', run: () => { setSec('contents'); setOpenSec('contents'); } }, { icon: 'heading', label: 'Header', run: () => { setSec('s1'); setOpenSec('s1'); } }, { icon: 'hash', label: 'Ref no.', run: () => { setSec('s1'); setOpenSec('s1'); } }] },
      { name: 'View', btns: [
        { icon: 'eye', label: showPreview ? 'Hide preview' : 'Show preview', run: () => setShowPreview(!showPreview), on: showPreview },
        { icon: 'grid', label: 'Fit page', run: () => setZoom(null), on: zoomSet === null },
        { icon: 'zoomOut', label: 'Zoom out', run: () => setZoom(Math.max(40, zoom - 10)) },
        { icon: 'zoomIn', label: 'Zoom in', run: () => setZoom(Math.min(160, zoom + 10)) },
      ] },
    ],
    [
      { name: 'Compose', btns: [{ icon: 'new', label: 'New issue', run: () => addObservation() }, { icon: 'book', label: 'Library', run: () => setLibrary(true) }] },
      { name: 'Extras', btns: [
        { icon: 'clip', label: 'Evidence', on: cur?.showEvidence, disabled: curIdx < 0, run: () => { patchCurrent({ showEvidence: !cur?.showEvidence }); setSec('s5'); } },
        { icon: 'chat', label: 'Response', on: cur?.showResponse, disabled: curIdx < 0, run: () => { patchCurrent({ showResponse: !cur?.showResponse }); setSec('s5'); } },
      ] },
      { name: 'Arrange', btns: [
        { icon: 'up', label: 'Move up', disabled: curIdx <= 0, run: () => moveCurrent(-1) },
        { icon: 'down', label: 'Move down', disabled: curIdx < 0 || curIdx >= view.length - 1, run: () => moveCurrent(1) },
        { icon: 'trash', label: 'Delete', disabled: curIdx < 0, run: deleteCurrent },
      ] },
    ],
    [
      { name: 'Excel', btns: [{ icon: 'grid', label: 'Paste table', run: clickPaste, disabled: !tableSection && sec !== 's5' }, { icon: 'copy', label: 'Copy table', run: () => clickTool('Copy'), disabled: !tableSection && sec !== 's5' }] },
      { name: 'Rows', btns: [{ icon: 'rowAdd', label: 'Add row', run: clickAddRow, disabled: !tableSection }] },
      { name: 'Go to table', btns: [
        { icon: 'table', label: 'Scope', run: () => setSec('s1') },
        { icon: 'sigma', label: 'Trust funds', run: () => setSec('s4') },
        { icon: 'sigma', label: 'Tithe', run: () => setSec('s7') },
        { icon: 'table', label: 'Controls', run: () => setSec('s8') },
        { icon: 'table', label: 'Compliance', run: () => setSec('s8') },
      ] },
    ],
    [
      { name: 'Check', btns: [
        { icon: 'scan', label: 'Brackets', run: () => setReview(findBrackets(audit)) },
        { icon: 'contrast', label: 'Black only', run: () => say('Report output is always pure black on white') },
      ] },
      { name: 'Opinion', btns: [{ icon: 'check', label: 'Opinion', run: () => setSec('s10') }, { icon: 'pen', label: 'Sign-off', run: () => setSec('s9') }] },
    ],
    [
      { name: 'Output', btns: [{ icon: 'print', label: 'Print', run: print }, { icon: 'pdf', label: 'PDF', run: pdf }, { icon: 'word', label: 'Word', run: word }] },
      { name: 'Options', btns: [{ icon: 'matrix', label: 'Response matrix', on: audit.includeMatrix, run: () => update((a) => ({ ...a, includeMatrix: !a.includeMatrix })) }] },
    ],
  ];

  const fileName = filePath ? filePath.split(/[\\/]/).pop() : 'Untitled audit';
  const previewRef = useRef<HTMLDivElement>(null);
  const focusId = sec === 's5' && current ? current : sec;
  // Fit the A4 page to the preview width unless the user has zoomed.
  useEffect(() => {
    const host = previewRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => setFit(Math.max(40, Math.min(100, Math.floor(((host.clientWidth - 40) / 794) * 100)))));
    ro.observe(host);
    return () => ro.disconnect();
  }, [showPreview]);
  useEffect(() => {
    const host = previewRef.current;
    const el = host?.querySelector(sec === 's5' && current ? '.r-focus' : `[data-sec="${sec}"]`) as HTMLElement | null;
    if (host && el) host.scrollTo({ top: host.scrollTop + el.getBoundingClientRect().top - host.getBoundingClientRect().top - 12, behavior: 'smooth' });
  }, [sec, current, zoomSet]);

  return (
    <div className="app">
      <header className="titlebar">
        <div className="brand"><span className="logo">AF</span>Audit Flow</div>
        <span className="file">{fileName}{dirty ? ' • edited' : ''} · saved on this PC</span>
        <div className="grow" />
        <span className="who">{settings.fullName ? `${settings.fullName} · ${settings.designation}` : 'Add your details in File › My details'}</span>
      </header>

      <div className="ribbon">
        <div className="ribbon-tabs" role="tablist">
          {TABS.map((t, i) => (
            <button key={t} role="tab" aria-selected={i === tab && !backstage} className={`rtab ${i === 0 ? 'file' : ''} ${i === tab && !backstage && i > 0 ? 'on' : ''}`}
              onClick={() => (i === 0 ? setBackstage('info') : (setTab(i), setBackstage(null)))}>{t}</button>
          ))}
        </div>
        <div className="ribbon-body">
          {groups[tab].map((g) => (
            <div key={g.name} className="rgroup">
              <div className="rbtns">
                {g.btns.map((b) => (
                  <button key={b.label} className={`rbtn ${b.on ? 'on' : ''}`} disabled={b.disabled} onClick={b.run}>
                    <Icon name={b.icon} color={b.disabled ? '#A0A8B2' : b.color ?? '#1E3A5F'} />
                    <span>{b.label}</span>
                  </button>
                ))}
              </div>
              <div className="rgroup-name">{g.name}</div>
            </div>
          ))}
        </div>
      </div>

      {recovered !== null && (
        <div className="recover-bar" role="status">
          <Icon name="update" size={18} color="#1E3A5F" />
          <span><b>Unsaved work recovered.</b> Audit Flow closed before this audit was saved{recovered ? ` (last change ${new Date(recovered).toLocaleString()})` : ''}. Nothing was lost.</span>
          <div className="grow" />
          <button className="btn sm primary" onClick={() => save(false)}>Save now</button>
          {filePath && <button className="btn sm" onClick={openLastSaved}>Open last saved file</button>}
          <button className="btn sm" onClick={() => setBackstage('recover')}>Earlier versions</button>
          <button className="icon-btn" aria-label="Dismiss" onClick={() => setRecovered(null)}><Icon name="close" size={16} /></button>
        </div>
      )}

      <div className="workspace">
        <aside className="outline">
          <div className="outline-title">{clean(audit.meta.churchName) || 'New audit'}{audit.meta.periodTo ? ` · ${audit.meta.periodTo.slice(-4)}` : ''}</div>
          <div className="muted small">Report outline · {pct}% complete</div>
          <div className="progress"><div style={{ width: `${pct}%` }} /></div>
          {SECTIONS.map((s) => {
            const off = s.keys.length > 0 && !s.keys.some((k) => isOn(audit, k));
            const kids = s.id === 's5' ? view.map((f, j) => ({ id: f.id, label: `F${String(j + 1).padStart(3, '0')} ${f.title || 'Untitled'}` })) : s.kids.map((k) => ({ id: '', label: k }));
            const isOpen = openSec === s.id;
            return (
              <div key={s.id}>
                <button className={`osec ${sec === s.id ? 'on' : ''}`} onClick={() => { setSec(s.id); setOpenSec(isOpen && sec === s.id ? null : s.id); }}>
                  <span className={`sdot s${s.st === null ? (off ? 0 : 2) : status[s.st]}`} /><span className={`grow ${off ? 'osec-off' : ''}`}>{s.label}</span>{off && <span className="muted small">off</span>}{kids.length > 0 && <span className="muted">{isOpen ? '▾' : '▸'}</span>}
                </button>
                {isOpen && kids.length > 0 && (
                  <div className="okids">
                    {kids.map((k) => (
                      <button key={k.label} className={`okid ${k.id && k.id === current ? 'on' : ''}`} onClick={() => { setSec(s.id); if (k.id) setCurrent(k.id); }}>{k.label}</button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        <main className="editor">
          {sec === 'contents' && <ContentsEditor audit={audit} update={update} />}
          {sec === 's1' && <><Section1 audit={audit} update={update} /><LetterEditor audit={audit} update={update} /></>}
          {sec === 's2' && <Section2 part="findings" audit={audit} update={update} openFinding={openFinding} />}
          {sec === 's5' && <Composer audit={audit} update={update} current={current} setCurrent={setCurrent} goTo23={() => { setSec('s2'); setOpenSec('s2'); }} />}
          {sec === 's4' && <TrustEditor audit={audit} update={update} />}
          {sec === 's5c' && <ClarificationEditor audit={audit} update={update} />}
          {sec === 's9' && <SignoffEditor audit={audit} update={update} />}
          {sec === 's7' && <Section3 audit={audit} update={update} />}
          {sec === 's8' && <><Section4 audit={audit} update={update} /><Section6 audit={audit} update={update} /></>}
          {sec === 's10' && <><Section7 audit={audit} update={update} /><Section8 audit={audit} update={update} /></>}
        </main>

        {showPreview && (
          <section className="preview">
            <div className="preview-bar">
              <span className="sync"><span className="pulse" />Live document sync</span>
              <span className="muted small">The report updates as you type</span>
              <div className="grow" />
              <button className="btn primary sm" onClick={pdf}><Icon name="pdf" size={16} color="#fff" />PDF</button>
            </div>
            <div className="preview-scroll" ref={previewRef}>
              <div className="page-wrap" style={{ zoom: zoom / 100 }}>
                <Report audit={audit} sectionId={focusId} />
              </div>
            </div>
          </section>
        )}
      </div>

      <footer className="statusbar">
        <span>{isDesktop ? 'Offline · autosaved' : 'Preview mode'}</span>
        <span>{view.length} finding{view.length === 1 ? '' : 's'}</span>
        <span>Version {version}</span>
        <div className="grow" />
        {upd.state === 'ready' && <button className="link-btn" onClick={() => setBackstage('updates')}>Update ready, restart to install</button>}
        <span>Black-only output ✓ · No brackets ✓</span>
        <span>Zoom {zoom}%{zoomSet === null ? ' (fit)' : ''}</span>
      </footer>

      {backstage && (
        <Backstage page={backstage} setPage={setBackstage} audit={audit} filePath={filePath} settings={settings} version={version} upd={upd}
          onNewBlank={newBlank} onNewSample={newSample} onOpen={open} onSave={() => save(false)} onSaveAs={() => save(true)}
          onPrint={print} onPdf={pdf} onWord={word} onSaveSettings={saveSettings} onRestore={restoreSnapshot} />
      )}

      {library && (
        <div className="modal-backdrop" onMouseDown={() => setLibrary(false)}>
          <div className="modal wide" role="dialog" aria-label="Audit library" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head"><Icon name="book" color="#fff" /><span>Key observations library</span><div className="grow" /><button className="icon-btn light" aria-label="Close" onClick={() => setLibrary(false)}><Icon name="close" size={18} color="#fff" /></button></div>
            <div className="modal-body lib">
              {KEY_OBSERVATIONS.map((o) => (
                <button key={o.title} className="lib-item" onClick={() => { addObservation(o.title); setLibrary(false); }}>
                  <span className="grow"><b>{o.title}</b><span className="muted small block">{KEY_DETAILS[o.title].area}</span></span>
                  <span className="btn sm">Insert</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {review && (
        <div className="modal-backdrop" onMouseDown={() => setReview(null)}>
          <div className="modal" role="dialog" aria-label="Brackets check" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head"><Icon name="scan" color="#fff" /><span>Brackets check</span><div className="grow" /><button className="icon-btn light" aria-label="Close" onClick={() => setReview(null)}><Icon name="close" size={18} color="#fff" /></button></div>
            <div className="modal-body">
              {review.length === 0 ? <p>No square brackets found. The report is clean.</p> : (
                <>
                  <p>Square brackets were typed in {review.length} place{review.length > 1 ? 's' : ''}. They are removed automatically in the printed report, but you may want to tidy the text:</p>
                  <ul className="plain-list">{review.slice(0, 30).map((r) => <li key={r}>{r}</li>)}</ul>
                </>
              )}
              <div className="row end"><button className="btn primary" onClick={() => setReview(null)}>Close</button></div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
      <style>{printPageCss(audit, settings.footerText || 'SDA Church CUC Audit Service')}</style>
      <ConfirmHost />
      <div className="print-only"><Report audit={audit} /></div>
    </div>
  );
}

// ---------------- File panel (opens from the left, like Office's File menu) ----------------
function Backstage(props: {
  page: FilePage; setPage: (p: FilePage | null) => void; audit: Audit; filePath: string | null; settings: Settings; version: string; upd: UpdateStatus;
  onNewBlank: () => void; onNewSample: () => void; onOpen: () => void; onSave: () => void; onSaveAs: () => void;
  onPrint: () => void; onPdf: () => void; onWord: () => void; onSaveSettings: (s: Settings) => void; onRestore: (id: string) => void;
}) {
  const { page, setPage, audit, settings, version, upd } = props;
  const nav: [FilePage, string, string, boolean?][] = [
    ['info', 'Info', 'info'], ['new', 'New', 'new'], ['open', 'Open', 'open'], ['save', 'Save', 'save'], ['recover', 'Recover', 'update'],
    ['print', 'Print', 'print'], ['export', 'Export', 'export'],
    ['details', 'My details', 'user', true], ['updates', 'Check for updates', 'update'], ['about', 'About', 'info'],
  ];
  const titles: Record<FilePage, string> = { recover: 'Recover unsaved work', info: 'Info', new: 'New', open: 'Open', save: 'Save', print: 'Print', export: 'Export', details: 'My details', updates: 'Check for updates', about: 'About Audit Flow' };
  return (
    <div className="backstage">
      <nav className="bs-nav">
        <button className="bs-back" onClick={() => setPage(null)}><Icon name="back" color="#fff" />Back</button>
        {nav.map(([id, label, icon, sep]) => (
          <div key={id}>
            {sep && <div className="bs-sep" />}
            <button className={`bs-item ${page === id ? 'on' : ''}`} onClick={() => setPage(id)}><Icon name={icon} size={18} color="#fff" />{label}</button>
          </div>
        ))}
      </nav>
      <div className="bs-main">
        <h1>{titles[page]}</h1>
        {page === 'info' && (
          <div className="bs-cards">
            <Card title="This audit" text={`${clean(audit.meta.churchName) || 'Untitled'} · ${clean(audit.meta.refNo) || 'no reference yet'}`} />
            <Card title="Findings" text={`${findingsView(audit).length} recorded`} />
            <Card title="Saved at" text={props.filePath || 'Not saved to a file yet (autosaved in Audit Flow)'} />
            <Card title="Classification" text="Confidential — for internal use only" />
          </div>
        )}
        {page === 'new' && (
          <div className="bs-cards">
            <Card icon="new" title="Blank new audit" text="Empty report with the full CUC structure. Your details fill the audit team." onClick={props.onNewBlank} primary />
            <Card icon="sample" title="Load sample church" text="Kaleerwe SDA Church, fully filled, for training and demonstration." onClick={props.onNewSample} />
            <Card icon="open" title="Open a saved audit" text="Continue an .auditflow file from this computer." onClick={props.onOpen} />
          </div>
        )}
        {page === 'open' && <div className="bs-cards"><Card icon="open" title="Browse this PC" text="Pick an .auditflow file. Tip: double-clicking an .auditflow file in Windows also opens it here." onClick={props.onOpen} primary /></div>}
        {page === 'save' && (
          <div className="bs-cards">
            <Card icon="save" title="Save" text={props.filePath ? `Save to ${props.filePath}` : 'Choose where to save this audit.'} onClick={props.onSave} primary />
            <Card icon="copy" title="Save as" text="Save a copy under a new name or on a USB drive." onClick={props.onSaveAs} />
          </div>
        )}
        {page === 'recover' && <RecoverPage onRestore={props.onRestore} />}
        {page === 'print' && <div className="bs-cards"><Card icon="print" title="Print full report" text="All sections on A4, black on white." onClick={props.onPrint} primary /></div>}
        {page === 'export' && (
          <div className="bs-cards">
            <Card icon="pdf" title="PDF" text="For sharing and filing. Opens when saved." onClick={props.onPdf} primary />
            <Card icon="word" title="Word (.docx)" text="Editable copy of the full report." onClick={props.onWord} />
          </div>
        )}
        {page === 'details' && <DetailsForm settings={settings} onSave={props.onSaveSettings} />}
        {page === 'updates' && <Updates settings={settings} version={version} upd={upd} onSaveSettings={props.onSaveSettings} />}
        {page === 'about' && (
          <div className="bs-text">
            <p><b>Audit Flow</b> version {version}</p>
            <p>Internal audit report automation for the Central Uganda Conference of the Seventh-day Adventist Church. Works fully offline; your audits are saved only on this computer.</p>
            <p className="muted">Shortcuts: Ctrl+S save · Ctrl+Shift+S save as · Ctrl+O open · Ctrl+P print.</p>
            {isDesktop && <p><button className="btn" onClick={() => api.openDataFolder()}>Open data folder</button> <span className="muted small">Autosave, recovery snapshots, settings and the log file (audit-flow.log).</span></p>}
          </div>
        )}
      </div>
    </div>
  );
}

function Card({ icon, title, text, onClick, primary }: { icon?: string; title: string; text: string; onClick?: () => void; primary?: boolean }) {
  const inner = <>{icon && <Icon name={icon} size={26} color={primary ? '#fff' : '#1E3A5F'} />}<b>{title}</b><span>{text}</span></>;
  return onClick ? <button className={`bs-card ${primary ? 'primary' : ''}`} onClick={onClick}>{inner}</button> : <div className="bs-card static">{inner}</div>;
}

function DetailsForm({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const [s, setS] = useState(settings);
  const F = (label: string, k: keyof Settings, type = 'text') => (
    <label className="field"><span className="field-label">{label}</span>
      <input className="input" type={type} value={String(s[k] ?? '')} onChange={(e) => setS({ ...s, [k]: type === 'number' ? Number(e.target.value) : e.target.value })} /></label>
  );
  return (
    <div className="bs-form">
      <p className="muted">These details fill the Audit Team block, Prepared By and the signature block on every new audit.</p>
      <div className="grid2">
        {F('Full name', 'fullName')}
        {F('Designation', 'designation')}
        {F('Audit supervisor', 'supervisor')}
        {F('Phone', 'phone', 'tel')}
        {F('Email', 'email', 'email')}
        {F('Conference Treasurer', 'confTreasurer')}
        {F('Reference prefix', 'refPrefix')}
        {F('Next report number', 'nextRefNo', 'number')}
      </div>
      <div className="grid2">
        <label className="field"><span className="field-label">Reports are addressed to (one line each)</span>
          <textarea className="input" rows={3} value={s.addressee ?? ''} onChange={(e) => setS({ ...s, addressee: e.target.value })} /></label>
        {F('Page footer text (the year is added)', 'footerText')}
      </div>
      <label className="check"><input type="checkbox" checked={s.usePreparedBy} onChange={(e) => setS({ ...s, usePreparedBy: e.target.checked })} /> Use my details as Prepared By on new reports</label>
      <div><button className="btn primary" onClick={() => onSave(s)}>Save details</button></div>
    </div>
  );
}

function Updates({ settings, version, upd, onSaveSettings }: { settings: Settings; version: string; upd: UpdateStatus; onSaveSettings: (s: Settings) => void }) {
  // Check as soon as the page opens (it fails quietly when the PC is offline).
  useEffect(() => { if (upd.state === 'idle' || upd.state === 'none' || upd.state === 'error') api.checkUpdates(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ver = version.replace(/\s*\(.*\)$/, '');
  type Look = { tone: 'ok' | 'busy' | 'new' | 'warn'; icon: string; title: string; text: string };
  const looks: Record<string, Look> = {
    idle: { tone: 'busy', icon: 'update', title: 'Checking for updates…', text: 'Connecting to the update server.' },
    checking: { tone: 'busy', icon: 'update', title: 'Checking for updates…', text: 'Connecting to the update server.' },
    none: { tone: 'ok', icon: 'check', title: 'You’re up to date', text: `Audit Flow ${ver} is the latest version.` },
    dev: { tone: 'warn', icon: 'info', title: 'Updates work in the installed app', text: 'This preview cannot update itself.' },
    available: { tone: 'new', icon: 'export', title: `Audit Flow ${'version' in upd ? upd.version : ''} is available`, text: settings.autoUpdate ? 'Downloading in the background. You can keep working.' : 'Download it now, or turn on automatic updates below.' },
    downloading: { tone: 'new', icon: 'export', title: 'Downloading update…', text: 'You can keep working while it downloads.' },
    ready: { tone: 'new', icon: 'check', title: `Audit Flow ${'version' in upd ? upd.version : ''} is ready to install`, text: 'Restart to finish. Your work is saved first.' },
    error: { tone: 'warn', icon: 'info', title: 'Couldn’t check for updates', text: 'This PC may be offline. Audit Flow will try again when it’s back online.' },
  };
  const l = looks[upd.state];
  const busy = upd.state === 'checking' || upd.state === 'idle';
  return (
    <div className="upd-card">
      <div className="upd-head">
        <span className="upd-tile"><Icon name="update" size={20} color="#1E3A5F" /></span>
        <b className="grow">Software update</b>
        <span className="muted">Version {ver}</span>
      </div>
      <div className="upd-body">
        <div className="upd-status">
          <span className={`upd-badge ${l.tone} ${busy ? 'spin' : ''}`}><Icon name={l.icon} size={22} stroke={2} /></span>
          <div>
            <div className="upd-title">{l.title}</div>
            <div className="muted">{l.text}</div>
          </div>
        </div>
        {upd.state === 'downloading' && <div className="bar"><div style={{ width: `${upd.percent}%` }} /></div>}
        <div className="row">
          {upd.state === 'ready' ? (
            <button className="btn primary pill" onClick={async () => {
              if (!(await ask('Audit Flow will close, install the update and reopen by itself in about a minute. Your work is saved. Please don’t open Audit Flow again until it reopens.', { ok: 'Restart now' }))) return;
              api.writeAutosaveSync({ ...(window as unknown as { __afLatest?: object }).__afLatest });
              api.installUpdate();
            }}><Icon name="update" size={18} color="#fff" />Restart to finish</button>
          ) : upd.state === 'available' && !settings.autoUpdate ? (
            <button className="btn primary pill" onClick={() => api.downloadUpdate()}><Icon name="export" size={18} color="#fff" />Download update</button>
          ) : (
            <button className="btn pill" disabled={busy || upd.state === 'downloading'} onClick={() => api.checkUpdates()}><Icon name="update" size={18} color="#1E3A5F" />Check for updates</button>
          )}
        </div>
      </div>
      <label className="upd-foot">
        <span className="grow"><b>Install updates automatically</b><span className="muted small block">When this PC is online, new versions download in the background and install when you close Audit Flow.</span></span>
        <input type="checkbox" role="switch" checked={settings.autoUpdate} onChange={(e) => onSaveSettings({ ...settings, autoUpdate: e.target.checked })} />
      </label>
    </div>
  );
}

function RecoverPage({ onRestore }: { onRestore: (id: string) => void }) {
  const [items, setItems] = useState<RecoveryItem[] | null>(null);
  useEffect(() => { api.listRecovery().then(setItems); }, []);
  return (
    <div className="bs-form" style={{ maxWidth: 760 }}>
      <p className="muted">Audit Flow saves your work after every change and keeps a snapshot every few minutes while you edit, even if the audit was never saved to a file. If the PC switched off or the app closed, pick a version to restore it.</p>
      {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p>No earlier versions yet.</p> : (
        <div className="recover-list">
          {items.map((it) => (
            <div key={it.id} className="recover-item">
              <div className="grow">
                <b>{it.savedAt ? new Date(it.savedAt).toLocaleString() : it.id}</b>
                <span className="muted small block">{it.church || 'Untitled audit'}{it.refNo ? ` · ${it.refNo}` : ''} · {it.findings} finding{it.findings === 1 ? '' : 's'}</span>
              </div>
              <button className="btn sm primary" onClick={() => onRestore(it.id)}>Restore</button>
            </div>
          ))}
        </div>
      )}
      {isDesktop && <div><button className="btn" onClick={() => api.openRecoveryFolder()}>Open recovery folder</button></div>}
    </div>
  );
}
