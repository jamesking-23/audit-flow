// Audit document model, blank/new audit factory, totals and text helpers.
import {
  DEFAULT_CONTROLS, DEFAULT_COMPLIANCE, MONTHS, DUE_BY_RATING,
  AUDIT_AREAS, type Rating,
} from './data/library';
import { findKeyObs, KEY_DETAILS, detailOf, categoryOf, MERGED_INTO } from './data/keyObservations';

export interface Meta {
  churchName: string; address: string; district: string; regNo: string; ngoNo: string;
  treasurer: string; chairperson: string; periodFrom: string; periodTo: string; fieldVisit: string;
  leadAuditor: string; icpauNo: string; supportingAuditors: string; supervisor: string;
  confTreasurer: string; refNo: string; reportDate: string; preparedBy: string; auditorDesignation?: string;
}
export interface ScopeRow { area: string; included: string; remarks: string }
export interface AmountRow { category: string; amount: number | null }
export interface TitheRow { month: string; collected: number | null; remitted: number | null }
export interface ControlRow { group: string; activity: string; rating: string; risk: string }
export interface ComplianceRow { group: string; requirement: string; status: string }
export interface EvidenceRow { date: string; description: string; amount: number | null }
export interface DistributionRow { recipient: string; role: string; date: string; mode: string; ack: string }
/**
 * Section 5 detail for a key observation (same id). Text fields left empty follow what was picked in 2.3;
 * anything typed here is the Section 5 wording.
 */
export interface Finding {
  id: string; title: string; area: string; rating: Rating | ''; condition: string;
  cause: string; risk: string; action: string; owner: string; due: string; repeated: boolean;
  showEvidence: boolean; evidence: EvidenceRow[]; showResponse: boolean; response: string;
  /** Report heading the finding is grouped under (Masanafu headings). Empty = from the library. */
  category?: string;
  /** Money involved, e.g. a financial loss, with its label. */
  amount?: number | null; amountLabel?: string;
}
/** A Section 2.3 key observation. Causes, risks and actions can each hold one or more items. */
export interface KeyObservation {
  id: string; title: string;
  /** Picked or typed conditions (one or more). `condition` is the single free-text field used by older versions. */
  conditions?: string[]; condition: string;
  causes: string[]; risks: string[]; actions: string[];
}

/** A key observation's conditions, whichever version saved it. */
export const conditionsOf = (k: KeyObservation): string[] => (k.conditions ?? (k.condition ? [k.condition] : []));

/** Every part of the report the auditor can switch on or off. */
export const SECTION_LIST = [
  { key: 'title', label: 'Title block (church, audit report, period)', group: 'Opening' },
  { key: 'addressee', label: 'Addressee and date', group: 'Opening' },
  { key: 'engagement', label: 'Audit engagement details', group: 'Opening' },
  { key: 'scope', label: 'Scope of the audit', group: 'Opening' },
  { key: 'tithe', label: 'Monthly tithe remittance schedule', group: 'Financial overview' },
  { key: 'controls', label: 'Internal controls checklist', group: 'Checklists' },
  { key: 'compliance', label: 'Statutory and SDA compliance checklist', group: 'Checklists' },
  { key: 'findings', label: 'Detailed audit findings (landscape)', group: 'Findings' },
  { key: 'trust', label: 'Policy compliance: trust funds schedule', group: 'Findings' },
  { key: 'clarification', label: 'Clarification of financial irregularities', group: 'Findings' },
  { key: 'lossSummary', label: 'Summary of financial loss', group: 'Findings' },
  { key: 'closing', label: 'Closing statement', group: 'Closing' },
  { key: 'signoff', label: 'Signed by auditor, with cc list', group: 'Closing' },
  { key: 'signatures', label: 'Opinion and three-person signature block', group: 'Closing' },
  { key: 'distribution', label: 'Distribution and action tracking log', group: 'Closing' },
  { key: 'verse', label: 'Closing scripture and retention note', group: 'Closing' },
] as const;
export type SectionKey = (typeof SECTION_LIST)[number]['key'];
/** Defaults follow the CUC internal audit report (Masanafu). */
export const DEFAULT_SECTIONS: Record<SectionKey, boolean> = {
  title: true, addressee: true, engagement: false, scope: false, tithe: false,
  controls: false, compliance: false, findings: true, trust: true, clarification: true,
  lossSummary: false, closing: true, signoff: true, signatures: false, distribution: false, verse: false,
};
export const isOn = (a: Audit, k: SectionKey) => (a.sections?.[k] ?? DEFAULT_SECTIONS[k]);

export interface TrustRow { fund: string; collections: number | null; remittances: number | null }
/** One trust funds table; its year is the table title. */
export interface TrustTable { id: string; year: string; rows: TrustRow[]; /** Spreadsheet version of the table, when the auditor edits it freely. */ grid?: Grid }
export const thisYear = () => String(new Date().getFullYear());
export const newTrustTable = (year = thisYear()): TrustTable => ({ id: `tt${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, year, rows: [] });
export interface Clarification {
  text: string; response: string;
  totalCollections: number | null; trustRemitted: number | null; notDeclared: number | null; notBanked: number | null;
  note: string; risks: string; recommendations: string;
}
export interface Letter { addressee: string; date: string; intro: string; closing: string; appreciation: string; signedBy: string; team: string; cc: string }

export const TRUST_FUNDS = ['Tithe', 'Camp Meeting Offering', 'Camp Meeting Offering 100%', 'Camp Meeting Offering 50%', 'Combined Offerings 50%', 'Prime Radio', 'Hope TV Channel', '13th Sabbath', 'Operation Unity', 'Kireka Hospital', 'Adventist Medical School (Kigali)'];

/** A table pasted from Excel exactly as copied (any number of columns and rows). */
export interface Grid { headers: string[]; rows: string[][] }

export interface Audit {
  version: 1;
  /** Tables replaced by a free-form paste, keyed by table: scope, income, expenditure, tithe, controls, compliance, distribution, ev:<findingId>. */
  custom?: Record<string, Grid>;
  /** Section 2.3. When empty, the report lists the Section 5 findings in the same layout. */
  keyObservations?: KeyObservation[];
  meta: Meta;
  scope: ScopeRow[];
  opinion: string;
  basisForOpinion: string;
  income: AmountRow[];
  expenditure: AmountRow[];
  tithe: TitheRow[];
  controls: ControlRow[];
  findings: Finding[];
  compliance: ComplianceRow[];
  distribution: DistributionRow[];
  includeMatrix: boolean;
  sections?: Partial<Record<SectionKey, boolean>>;
  letter?: Letter;
  /** Old flat list (fund rows with a year column); moved into trustTables when opened. */
  trustFunds?: (TrustRow & { year?: string })[];
  trustTables?: TrustTable[];
  trustText?: { intro: string; risks: string; recommendations: string };
  clarification?: Clarification;
}

export interface Settings {
  fullName: string; designation: string; icpauNo: string; supervisor: string; phone: string;
  email: string; confTreasurer: string; refPrefix: string; nextRefNo: number;
  usePreparedBy: boolean; autoUpdate: boolean;
  /** Letter-style addressee printed at the top of each report. */
  addressee?: string;
  /** Left side of the page footer. */
  footerText?: string;
}

export const DEFAULT_ADDRESSEE = 'The Executive Treasurer\nSDA Church Central (U) Conference\nP.O. Box 22, Kampala';

export function defaultLetter(settings?: Settings): Letter {
  return {
    addressee: settings?.addressee || DEFAULT_ADDRESSEE,
    date: '',
    intro: 'The matters detailed in this report reflect matters coming to our attention during the course of the audit. We are requesting you to respond to each issue raised.',
    closing: 'All recommendations, among others, will minimise chances of errors and fraud, and will boost operational efficiency and financial performance.',
    appreciation: 'We appreciate the cooperation given to us by the Church Pastor and Treasurer.',
    signedBy: settings?.fullName ?? '',
    team: 'CUC Internal Audit Team',
    cc: 'C.U.C Officers\nChurch Pastor\nChurch Board',
  };
}

export const DEFAULT_TRUST_TEXT = {
  intro: 'We observed the following trust funds collected and not remitted to the Conference Treasury.',
  risks: 'Trust funds not remitted.\nNo segregation of duties as required by the accounting practice.\nSensitivity of management on financial information wanting.\nTimely reporting of finances is weak.',
  recommendations: 'Put in place internal control measures that will help control movement of funds, safeguard church funds and clean records, checked and verified by designated individuals and properly filed.\nRemit outstanding funds to CUC treasury.',
};

export const DEFAULT_CLARIFICATION: Clarification = {
  text: 'We contacted the Treasurer in charge to clarify on the above irregularities but we did not receive any response.',
  response: '',
  totalCollections: null, trustRemitted: null, notDeclared: null, notBanked: null,
  note: '',
  risks: 'Unauthorised expenditure.\nInternal controls are not functional.\nSensitivity of management on financial information wanting.\nMisappropriation of church funds.',
  recommendations: 'All expenditure should be authorised by the Church Board.\nCorrective action is needed to rectify this anomaly.\nEstablish a finance committee to oversee church finances.',
};

export const DEFAULT_SETTINGS: Settings = {
  fullName: '', designation: 'Internal Auditor', icpauNo: '', supervisor: '', phone: '', email: '',
  confTreasurer: '', refPrefix: 'CUC-IA', nextRefNo: 1, usePreparedBy: true, autoUpdate: true,
  addressee: DEFAULT_ADDRESSEE, footerText: 'SDA Church CUC Audit Service',
};

let seq = 0;
export const uid = () => `f${Date.now().toString(36)}${(seq++).toString(36)}`;

export function newFinding(id: string = uid()): Finding {
  return {
    id, title: '', area: '', rating: '', condition: '', cause: '', risk: '', action: '', owner: '', due: '',
    repeated: false, showEvidence: false, evidence: [], showResponse: false, response: '',
  };
}

export function newKeyObservation(title = ''): KeyObservation {
  return { id: uid(), title, conditions: [], condition: '', causes: [], risks: [], actions: [] };
}

export function blankAudit(settings?: Settings): Audit {
  const year = new Date().getFullYear();
  const ref = settings ? `${settings.refPrefix}-${year}-${String(settings.nextRefNo).padStart(3, '0')}` : '';
  const me = settings?.usePreparedBy ? settings.fullName : '';
  return {
    version: 1,
    meta: {
      churchName: '', address: '', district: '', regNo: '', ngoNo: '', treasurer: '', chairperson: '',
      periodFrom: '', periodTo: '', fieldVisit: '', leadAuditor: me, icpauNo: settings?.icpauNo ?? '',
      supportingAuditors: '', supervisor: settings?.supervisor ?? '', confTreasurer: settings?.confTreasurer ?? '',
      refNo: ref, reportDate: '', preparedBy: me, auditorDesignation: settings?.designation ? `Conference ${settings.designation}`.replace('Conference Conference', 'Conference') : 'Conference Internal Auditor',
    },
    scope: AUDIT_AREAS.map((area) => ({ area, included: 'Yes', remarks: '' })),
    opinion: '',
    basisForOpinion: '',
    income: [
      { category: 'Tithe', amount: null }, { category: 'Combined Offerings', amount: null },
      { category: 'Local Church Budget', amount: null }, { category: 'Thanksgiving', amount: null },
    ],
    expenditure: [
      { category: 'Tithe Remitted to Conference', amount: null }, { category: 'Utilities', amount: null },
      { category: 'Repairs & Maintenance', amount: null }, { category: 'Evangelism', amount: null },
    ],
    tithe: MONTHS.map((month) => ({ month, collected: null, remitted: null })),
    controls: DEFAULT_CONTROLS.map((c) => ({ ...c, rating: '', risk: '' })),
    findings: [],
    compliance: DEFAULT_COMPLIANCE.map((c) => ({ ...c, status: '' })),
    distribution: [
      { recipient: '', role: 'Central Uganda Conference Management Committee', date: '', mode: '', ack: '' },
      { recipient: '', role: 'Conference Treasurer', date: '', mode: '', ack: '' },
      { recipient: '', role: 'Church Board Chairperson', date: '', mode: '', ack: '' },
    ],
    includeMatrix: false,
    sections: { ...DEFAULT_SECTIONS },
    letter: defaultLetter(settings),
    trustTables: [newTrustTable()],
    trustText: { ...DEFAULT_TRUST_TEXT },
    clarification: { ...DEFAULT_CLARIFICATION },
  };
}

export const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);

export function fmtUGX(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  const s = Math.abs(Math.round(n)).toLocaleString('en-US');
  return n < 0 ? `(${s})` : s;
}

export function parseAmount(v: string): number | null {
  const t = (v ?? '').trim();
  if (!t) return null;
  const neg = /^\(.*\)$/.test(t) || t.startsWith('-');
  const digits = t.replace(/[^0-9.]/g, '');
  if (!/[0-9]/.test(digits)) return null;
  const n = Number(digits);
  if (Number.isNaN(n)) return null;
  return neg ? -n : n;
}

/** Report text never shows square brackets (spec rule). */
export const clean = (s: string | null | undefined) => (s ?? '').replace(/[[\]]/g, '').trim();

export function findingRef(audit: Audit, index: number) {
  const year = (audit.meta.refNo.match(/(\d{4})/) || [])[1] || String(new Date().getFullYear());
  return `CUC-IA-${year}-F${String(index + 1).padStart(3, '0')}`;
}

export function ratingCounts(audit: Audit) {
  const ids: Rating[] = ['CRITICAL', 'SIGNIFICANT', 'MODERATE', 'MINOR'];
  const fs = findingsView(audit);
  return ids.map((id) => ({
    id,
    found: fs.filter((f) => f.rating === id).length,
    repeated: fs.filter((f) => f.rating === id && f.repeated).length,
  }));
}

/** Section completion for the outline: 0 = not started, 1 = in progress, 2 = done. */
export function sectionStatus(a: Audit): number[] {
  const m = a.meta;
  const s1filled = [m.churchName, m.periodFrom, m.periodTo, m.leadAuditor, m.refNo].filter(Boolean).length;
  const st = (filled: number, total: number) => (filled === 0 ? 0 : filled >= total ? 2 : 1);
  const titheFilled = a.tithe.filter((t) => t.collected !== null).length;
  const ctrl = a.controls.filter((c) => c.rating).length;
  const comp = a.compliance.filter((c) => c.status).length;
  const dist = a.distribution.filter((d) => d.recipient || d.date).length;
  return [
    st(s1filled, 5),
    st((a.opinion ? 1 : 0) + ((a.keyObservations ?? []).length ? 1 : 0), 2),
    st((a.income.some((r) => r.amount !== null) ? 1 : 0) + (a.expenditure.some((r) => r.amount !== null) ? 1 : 0) + (titheFilled ? 1 : 0), 3),
    st(ctrl, a.controls.length),
    st(findingsView(a).filter((f) => f.title && f.condition && f.needs.length === 0).length, Math.max(1, findingsView(a).length)),
    st(comp, a.compliance.length),
    st((a.opinion ? 1 : 0) + (a.basisForOpinion || a.opinion === 'UNQUALIFIED' ? 1 : 0), 2),
    st(dist, a.distribution.length),
  ];
}

/** Find any square brackets left in the audit text (Review › Brackets check). */
export function findBrackets(a: Audit): string[] {
  const hits: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'string') { if (/[[\]]/.test(v)) hits.push(`${path}: ${v.slice(0, 60)}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path} ${i + 1}`));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, path ? `${path} › ${k}` : k));
  };
  walk(a, '');
  return hits;
}


// ---------- Free-form (pasted) tables ----------
const isNum = (v: string) => /[0-9]/.test(v) && parseAmount(v) !== null && !/[a-z]{2,}/i.test(v.replace(/ugx|shs?/gi, ''));

const NOT_MONEY = /\b(code|no\.?|number|num|#|ref|id|year|yr|date|qty|quantity|count|rank|s\/n|sn|item no|voucher no|receipt no)\b/i;
const MONEY = /(ugx|shs|amount|amt|total|actual|budget|variance|collected|remitted|balance|value|cost|price|income|expenditure|paid|received|tithe|offering)/i;

/** Columns that hold money: every filled cell is a number, and the heading or the figures look like amounts. */
export function numericCols(g0: Grid): boolean[] {
  const g = evalGrid(g0);
  return g.headers.map((h, c) => {
    const vals = g.rows.map((r) => (r[c] ?? '').trim()).filter(Boolean);
    if (!vals.length || !vals.every(isNum)) return false;
    if (NOT_MONEY.test(h) && !MONEY.test(h)) return false;
    if (MONEY.test(h)) return true;
    return vals.some((v) => /[,()]/.test(v) || Math.abs(parseAmount(v) ?? 0) >= 1000);
  });
}

/* ---------- Spreadsheet formulas in tables ----------
   Cells that start with "=" are formulas. Columns are lettered A, B, C… and body rows numbered 1, 2, 3…
   (the heading row is not numbered). Supported: numbers, cell references (B3), ranges (B1:B5),
   + - * / and brackets, and SUM, AVERAGE, MIN, MAX, COUNT. */

export const isFormula = (v: string) => /^\s*=/.test(v ?? '');
export const colName = (c: number): string => (c < 26 ? String.fromCharCode(65 + c) : colName(Math.floor(c / 26) - 1) + String.fromCharCode(65 + (c % 26)));
const colIndex = (s: string) => s.toUpperCase().split('').reduce((n, ch) => n * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
export const cellRef = (r: number, c: number) => `${colName(c)}${r + 1}`;
const REF = /\$?([A-Za-z]{1,3})\$?(\d+)/;

class FormulaError extends Error {}

/** Evaluates every formula in a grid. Returns the value of each cell: a number, text, or an error such as #REF!. */
export function evalCells(g: Grid): (number | string | null)[][] {
  const memo = new Map<string, number | string | null>();
  const visiting = new Set<string>();
  const raw = (r: number, c: number) => g.rows[r]?.[c] ?? '';
  const valueAt = (r: number, c: number): number | string | null => {
    const k = `${r},${c}`;
    if (memo.has(k)) return memo.get(k)!;
    const v = raw(r, c);
    let out: number | string | null;
    if (!isFormula(v)) out = v.trim() === '' ? null : (isNum(v) ? parseAmount(v) : v);
    else if (visiting.has(k)) out = '#CYCLE!';
    else {
      visiting.add(k);
      try { out = evalFormula(v.trim().slice(1)); } catch (e) { out = e instanceof FormulaError ? e.message : '#ERR!'; }
      visiting.delete(k);
    }
    memo.set(k, out);
    return out;
  };
  const numAt = (r: number, c: number): number => {
    if (r < 0 || c < 0 || r >= g.rows.length || c >= g.headers.length) throw new FormulaError('#REF!');
    const v = valueAt(r, c);
    if (typeof v === 'string' && v.startsWith('#')) throw new FormulaError(v);
    return typeof v === 'number' ? v : 0;
  };
  const evalFormula = (src: string): number => {
    const toks = src.toUpperCase().match(/\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|[A-Z]+(?=\s*\()|#REF!|\d[\d,]*(?:\.\d+)?|[-+*/(),]|\S/g) ?? [];
    let i = 0;
    const peek = () => toks[i];
    const take = (t?: string) => { const x = toks[i++]; if (t && x !== t) throw new FormulaError('#ERR!'); return x; };
    const range = (t: string): number[] => {
      const [a, b = a] = t.split(':');
      const ma = a.match(REF)!, mb = b.match(REF)!;
      const r0 = Math.min(+ma[2], +mb[2]) - 1, r1 = Math.max(+ma[2], +mb[2]) - 1;
      const c0 = Math.min(colIndex(ma[1]), colIndex(mb[1])), c1 = Math.max(colIndex(ma[1]), colIndex(mb[1]));
      const out: number[] = [];
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (r >= g.rows.length || c >= g.headers.length) throw new FormulaError('#REF!');
        const v = valueAt(r, c);
        if (typeof v === 'string' && v.startsWith('#')) throw new FormulaError(v);
        if (typeof v === 'number') out.push(v);
      }
      return out;
    };
    const factor = (): number => {
      const t = take();
      if (t === undefined) throw new FormulaError('#ERR!');
      if (t === '-') return -factor();
      if (t === '+') return factor();
      if (t === '(') { const v = expr(); take(')'); return v; }
      if (t === '#REF!') throw new FormulaError('#REF!');
      if (/^\d/.test(t)) return Number(t.replace(/,/g, ''));
      if (/^\$?[A-Z]{1,3}\$?\d+$/.test(t)) { const m = t.match(REF)!; return numAt(+m[2] - 1, colIndex(m[1])); }
      if (/^[A-Z]+$/.test(t)) {
        take('(');
        const vals: number[] = [];
        while (peek() !== ')') {
          if (peek() === undefined) throw new FormulaError('#ERR!');
          if (/^\$?[A-Z]{1,3}\$?\d+:/.test(peek()!)) vals.push(...range(take()!));
          else vals.push(expr());
          if (peek() === ',') take(',');
        }
        take(')');
        switch (t) {
          case 'SUM': return vals.reduce((a, b) => a + b, 0);
          case 'AVERAGE': case 'AVG': return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
          case 'MIN': return vals.length ? Math.min(...vals) : 0;
          case 'MAX': return vals.length ? Math.max(...vals) : 0;
          case 'COUNT': return vals.length;
          default: throw new FormulaError('#NAME?');
        }
      }
      throw new FormulaError('#ERR!');
    };
    const term = (): number => {
      let v = factor();
      while (peek() === '*' || peek() === '/') {
        const op = take(); const w = factor();
        if (op === '/' && w === 0) throw new FormulaError('#DIV/0!');
        v = op === '*' ? v * w : v / w;
      }
      return v;
    };
    const expr = (): number => {
      let v = term();
      while (peek() === '+' || peek() === '-') { const op = take(); const w = term(); v = op === '+' ? v + w : v - w; }
      return v;
    };
    const v = expr();
    if (i < toks.length) throw new FormulaError('#ERR!');
    return Math.round(v * 100) / 100;
  };
  return g.rows.map((row, r) => row.map((_, c) => valueAt(r, c)));
}

/** The grid with every formula replaced by its result (amounts with separators), for printing and copying. */
export function evalGrid(g: Grid): Grid {
  if (!g.rows.some((r) => r.some(isFormula))) return g;
  const vals = evalCells(g);
  return { headers: g.headers, rows: g.rows.map((row, r) => row.map((v, c) => {
    if (!isFormula(v)) return v;
    const x = vals[r][c];
    return typeof x === 'number' ? fmtUGX(x) : String(x ?? '');
  })) };
}

/** True when the auditor has made their own totals (a formula or a row labelled Total), so no automatic total row is added. */
export const userTotals = (g: Grid) => g.rows.some((r) => r.some(isFormula) || /^\s*(grand\s+|sub\s*-?\s*)?totals?\b/i.test(r.find((x) => x.trim()) ?? ''));

/** Rewrites cell references in a formula after a row or column is inserted (delta 1) or deleted (delta -1) at `at`. */
export function shiftRefs(f: string, axis: 'row' | 'col', at: number, delta: 1 | -1): string {
  if (!isFormula(f)) return f;
  const parse = (ref: string) => { const m = ref.match(/^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/)!; return { d1: m[1], d2: m[3], c: colIndex(m[2]), r: +m[4] - 1 }; };
  const put = (x: { d1: string; d2: string; c: number; r: number }) => `${x.d1}${colName(x.c)}${x.d2}${x.r + 1}`;
  const idx = (x: { c: number; r: number }) => (axis === 'row' ? x.r : x.c);
  const move = (x: { c: number; r: number }, by: number) => { if (axis === 'row') x.r += by; else x.c += by; };
  const one = (ref: string) => {
    const x = parse(ref);
    if (delta === -1 && idx(x) === at) return '#REF!';
    if (idx(x) >= at) move(x, delta);
    return put(x);
  };
  return f.replace(/(\$?[A-Za-z]{1,3}\$?\d+)(?::(\$?[A-Za-z]{1,3}\$?\d+))?(?![A-Za-z(])/g, (m, a, b) => {
    if (!b) return one(a);
    // A range shrinks or grows like in Excel; it only breaks when every row/column of it is deleted.
    const x = parse(a), y = parse(b);
    const lo = Math.min(idx(x), idx(y)), hi = Math.max(idx(x), idx(y));
    if (delta === -1 && lo === at && hi === at) return '#REF!';
    for (const z of [x, y]) {
      const i = idx(z);
      if (delta === 1 ? i >= at : i > at) move(z, delta);
      else if (delta === -1 && i === at && i === hi) move(z, -1);
    }
    return `${put(x)}:${put(y)}`;
  });
}
const shiftAll = (g: Grid, axis: 'row' | 'col', at: number, delta: 1 | -1): Grid =>
  ({ headers: g.headers, rows: g.rows.map((r) => r.map((v) => shiftRefs(v, axis, at, delta))) });

export function gridInsertRow(g: Grid, at: number): Grid {
  const s = shiftAll(g, 'row', at, 1);
  return { headers: s.headers, rows: [...s.rows.slice(0, at), s.headers.map(() => ''), ...s.rows.slice(at)] };
}
export function gridDeleteRows(g: Grid, from: number, to: number): Grid {
  let s = g;
  for (let r = to; r >= from; r--) { s = shiftAll(s, 'row', r, -1); s = { headers: s.headers, rows: s.rows.filter((_, i) => i !== r) }; }
  return s;
}
export function gridInsertCol(g: Grid, at: number, name = 'New column'): Grid {
  const s = shiftAll(g, 'col', at, 1);
  return { headers: [...s.headers.slice(0, at), name, ...s.headers.slice(at)], rows: s.rows.map((r) => [...r.slice(0, at), '', ...r.slice(at)]) };
}
export function gridDeleteCols(g: Grid, from: number, to: number): Grid {
  let s = g;
  for (let c = to; c >= from; c--) {
    if (s.headers.length <= 1) break;
    s = shiftAll(s, 'col', c, -1);
    s = { headers: s.headers.filter((_, i) => i !== c), rows: s.rows.map((r) => r.filter((_, i) => i !== c)) };
  }
  return s;
}

/** Column totals (null for columns that are not money). Formulas count by their result; rows labelled Total are left out. */
export function gridTotals(g0: Grid): (number | null)[] {
  const g = evalGrid(g0);
  const num = numericCols(g);
  const body = g.rows.filter((r) => !/^\s*(grand\s+|sub\s*-?\s*)?totals?\b/i.test(r.find((x) => x.trim()) ?? ''));
  return g.headers.map((_, c) => (num[c] ? body.reduce((a, r) => a + (parseAmount(r[c] ?? '') ?? 0), 0) : null));
}

/** The main amount of a pasted money table: the "Actual" column if there is one, else the last amount column that is not a budget or variance. */
export function gridMainTotal(g: Grid): number {
  const t = gridTotals(g);
  const idx = t.map((x, i) => (x !== null ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return 0;
  const actual = idx.find((i) => /actual/i.test(g.headers[i]));
  const plain = idx.filter((i) => !/variance|budget|difference|diff/i.test(g.headers[i]));
  const pick = actual ?? (plain.length ? plain[plain.length - 1] : idx[idx.length - 1]);
  return t[pick] ?? 0;
}

/** Where to write "TOTAL" in a pasted table's total row: the first column that is not money. */
export function totalLabelCol(g: Grid): number {
  const num = numericCols(g);
  const i = num.findIndex((x) => !x);
  return i < 0 ? -1 : i;
}

export function setCustom(a: Audit, key: string, g: Grid | null): Audit {
  const custom = { ...(a.custom ?? {}) };
  if (g) custom[key] = g; else delete custom[key];
  return { ...a, custom };
}

/** Format a pasted cell for the report: amounts get thousands separators. */
export function fmtCell(v: string, numeric: boolean): string {
  if (!numeric) return clean(v);
  const n = parseAmount(v);
  return n === null ? clean(v) : fmtUGX(n);
}

/** What Section 2.3 prints: the key observations, in order. */
export function keyObsForReport(a: Audit): KeyObservation[] {
  return a.keyObservations ?? [];
}

/** A Section 5 finding with every field worked out from its 2.3 key observation. */
export interface FindingView extends Omit<Finding, 'rating'> {
  rating: Rating;
  /** The issue was typed in 2.3 (not from the standard list). */
  customIssue: boolean;
  /** Items typed in 2.3 that still need their Section 5 wording. */
  needs: string[];
  /** Which fields hold Section 5 wording typed by the user (rather than following 2.3). */
  edited: { condition: boolean; cause: boolean; risk: boolean; action: boolean };
  /** The 2.3 wording each field falls back to. */
  from23: { condition: string; cause: string; risk: string; action: string };
}

export function findingsView(a: Audit): FindingView[] {
  return (a.keyObservations ?? []).map((k) => {
    const f = a.findings.find((x) => x.id === k.id) ?? newFinding(k.id);
    const t = findKeyObs(k.title);
    const d = t ? KEY_DETAILS[t.title] : undefined;
    const std = (items: string[], opts: string[]) => items.filter((i) => opts.includes(i));
    const cus = (items: string[], opts: string[]) => items.filter((i) => !opts.includes(i));
    const opts = t ?? { conditions: [], causes: [], risks: [], actions: [] };
    const conds = conditionsOf(k);
    // Section 5 gets the detailed wording of each standard phrase picked in 2.3.
    const detail = (items: string[], o: string[], field: 'conditions' | 'causes' | 'risks' | 'actions') =>
      std(items, o).map((x) => detailOf(k.title, field, x)).join('\n');
    const from23 = {
      // Conditions are the facts observed: standard ones get their detailed wording, typed ones are used as typed.
      condition: conds.map((x) => (opts.conditions.includes(x) ? detailOf(k.title, 'conditions', x) : x)).join('\n'),
      cause: detail(k.causes, opts.causes, 'causes'),
      risk: detail(k.risks, opts.risks, 'risks'),
      action: detail(k.actions, opts.actions, 'actions'),
    };
    const needs: string[] = [];
    if (!t) {
      if (!f.area) needs.push('Audit area');
    }
    ([['cause', 'Cause', k.causes, opts.causes], ['risk', 'Risk', k.risks, opts.risks], ['action', 'Action required', k.actions, opts.actions]] as const)
      .forEach(([key, label, items, o]) => {
        if (f[key]) return;
        const c = cus(items, o);
        if (c.length) c.forEach((x) => needs.push(`${label}: ${x}`));
        else if (!t && !items.length) needs.push(label);
      });
    const rating = (f.rating || d?.rating || 'SIGNIFICANT') as Rating;
    return {
      ...f,
      title: k.title,
      condition: f.condition || from23.condition,
      cause: f.cause || from23.cause,
      risk: f.risk || from23.risk,
      action: f.action || from23.action,
      area: f.area || d?.area || '',
      category: f.category || categoryOf(t ? t.title : ''),
      rating,
      owner: f.owner || d?.owner || '',
      due: f.due || DUE_BY_RATING[rating],
      customIssue: !t,
      needs,
      edited: { condition: !!f.condition, cause: !!f.cause, risk: !!f.risk, action: !!f.action },
      from23,
    };
  });
}

/** Save a Section 5 change for a key observation's finding (creating the detail record if needed). */
export function patchFinding(a: Audit, id: string, patch: Partial<Finding>): Audit {
  const exists = a.findings.some((f) => f.id === id);
  const findings = exists ? a.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)) : [...a.findings, { ...newFinding(id), ...patch }];
  return { ...a, findings };
}

/**
 * Bring an audit saved by an older version up to date: every Section 5 finding must belong to a 2.3 key observation.
 * Findings that had none become key observations, keeping their wording as the Section 5 text.
 */
export function migrate(a: Audit): Audit {
  const kobs = [...(a.keyObservations ?? [])];
  for (const f of a.findings) {
    if (!kobs.some((k) => k.id === f.id)) {
      kobs.push({ id: f.id, title: f.title, conditions: f.condition ? [f.condition] : [], condition: '', causes: f.cause ? [f.cause] : [], risks: f.risk ? [f.risk] : [], actions: f.action ? [f.action] : [] });
    }
  }
  // Older versions kept one free-text condition per key observation; it becomes the first item of the list.
  for (let i = 0; i < kobs.length; i++) {
    if (!kobs[i].conditions) kobs[i] = { ...kobs[i], conditions: kobs[i].condition ? [kobs[i].condition] : [], condition: '' };
    if (MERGED_INTO[kobs[i].title]) kobs[i] = { ...kobs[i], title: MERGED_INTO[kobs[i].title] };
  }
  const findings = a.findings.filter((f) => kobs.some((k) => k.id === f.id));
  // "Uganda Union Mission" is no longer part of the report: drop the unused default distribution row.
  const distribution = a.distribution.filter((d) => !(d.role === 'Uganda Union Mission Auditor' && !d.recipient && !d.date && !d.ack));
  return {
    ...a, keyObservations: kobs, findings, distribution,
    letter: a.letter ?? defaultLetter(),
    trustTables: a.trustTables ?? trustTablesFrom(a.trustFunds),
    trustFunds: undefined,
    trustText: a.trustText ?? { ...DEFAULT_TRUST_TEXT },
    clarification: a.clarification ?? { ...DEFAULT_CLARIFICATION },
  };
}

export const AREA_CHOICES = ['', ...AUDIT_AREAS];

/** "Deadline: within 30 days of this report" / "Deadline: next audit cycle". */
export function deadlineText(due: string): string {
  const d = clean(due);
  if (!d) return '';
  if (/cycle|next|month|immediate/i.test(d) && !/^\d/.test(d)) return d.charAt(0).toLowerCase() + d.slice(1);
  return `within ${d}${/report/i.test(d) ? '' : ' of this report'}`;
}

/** Trust funds: outstanding per row, totals per year and overall. */
/** Builds year tables from the old flat list (one table per year, in order of first appearance). */
function trustTablesFrom(old?: (TrustRow & { year?: string })[]): TrustTable[] {
  if (!old?.length) return [newTrustTable()];
  const years = [...new Set(old.map((r) => (r.year ?? '').trim()))];
  return years.map((y) => ({ ...newTrustTable(y || thisYear()), rows: old.filter((r) => (r.year ?? '').trim() === y).map(({ fund, collections, remittances }) => ({ fund, collections, remittances })) }));
}

/** Tables that have at least one row. */
export const filledTrustTables = (a: Audit) => (a.trustTables ?? []).filter((t) => t.rows.length > 0 || (t.grid && t.grid.rows.length > 0));

export function trustSummary(a: Audit) {
  const byYear = filledTrustTables(a).map((t) => {
    if (t.grid) {
      // Spreadsheet table: totals come from the columns headed Collect…, Remit… and Outstanding/Balance.
      const tot = gridTotals(t.grid);
      const col = (re: RegExp) => { const i = t.grid!.headers.findIndex((h) => re.test(h)); return i >= 0 ? tot[i] ?? 0 : null; };
      const collections = col(/collect/i) ?? 0, remittances = col(/remit/i) ?? 0;
      const outstanding = col(/outstand|balance|unremit|not remit/i) ?? collections - remittances;
      return { year: t.year, rows: [] as (TrustRow & { outstanding: number })[], grid: t.grid, collections, remittances, outstanding };
    }
    const rs = t.rows.map((r) => ({ ...r, outstanding: (r.collections ?? 0) - (r.remittances ?? 0) }));
    return { year: t.year, rows: rs, grid: undefined as Grid | undefined, collections: sum(rs.map((r) => r.collections)), remittances: sum(rs.map((r) => r.remittances)), outstanding: rs.reduce((x, r) => x + r.outstanding, 0) };
  });
  const rows = byYear.flatMap((y) => y.rows);
  return { byYear, collections: sum(rows.map((r) => r.collections)), remittances: sum(rows.map((r) => r.remittances)), outstanding: rows.reduce((x, r) => x + r.outstanding, 0) };
}

/** Local church funds analysis: collections less trust remitted, undeclared and not banked. */
export function localFunds(c: Clarification) {
  const cashBalance = (c.totalCollections ?? 0) - (c.trustRemitted ?? 0);
  const balance = cashBalance - (c.notDeclared ?? 0) - (c.notBanked ?? 0);
  return { cashBalance, balance, filled: [c.totalCollections, c.trustRemitted, c.notDeclared, c.notBanked].some((x) => x !== null) };
}

/** Findings grouped under their headings, in Masanafu order, with letters (a), (b)… within each heading. */
export function groupedFindings(a: Audit, categories: readonly string[]) {
  const fv = findingsView(a);
  const used = [...categories, ...new Set(fv.map((f) => f.category || 'Other Matters').filter((c) => !categories.includes(c)))];
  return used.map((c) => {
    const items = fv.filter((f) => (f.category || 'Other Matters') === c);
    return { category: c, items: items.map((f, i) => ({ f, letter: items.length > 1 ? `(${String.fromCharCode(97 + i)})` : '' })) };
  }).filter((g) => g.items.length);
}

/** Money amounts recorded on findings, plus trust and local-fund shortfalls, for the financial loss summary. */
export function lossItems(a: Audit) {
  const out = findingsView(a).filter((f) => (f.amount ?? 0) !== 0).map((f) => ({ label: f.title, kind: f.amountLabel || 'Financial loss', amount: f.amount ?? 0 }));
  const t = trustSummary(a);
  if (isOn(a, 'trust') && t.outstanding) out.push({ label: 'Trust funds not remitted', kind: 'Outstanding remittance', amount: t.outstanding });
  const c = a.clarification;
  if (c && isOn(a, 'clarification')) { const l = localFunds(c); if (l.filled && l.balance) out.push({ label: 'Local church funds not accounted for', kind: 'Unaccounted balance', amount: l.balance }); }
  return out;
}

/** The audit period as printed in titles. */
export function periodText(m: Meta) {
  const from = clean(m.periodFrom), to = clean(m.periodTo);
  return from || to ? `${from}${from && to ? ' – ' : ''}${to}` : '';
}
