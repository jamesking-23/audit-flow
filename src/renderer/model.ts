// Audit document model, blank/new audit factory, totals and text helpers.
import {
  DEFAULT_CONTROLS, DEFAULT_COMPLIANCE, MONTHS, DUE_BY_RATING,
  AUDIT_AREAS, type Rating,
} from './data/library';
import { findKeyObs, KEY_DETAILS, detailOf } from './data/keyObservations';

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
}

export interface Settings {
  fullName: string; designation: string; icpauNo: string; supervisor: string; phone: string;
  email: string; confTreasurer: string; refPrefix: string; nextRefNo: number;
  usePreparedBy: boolean; autoUpdate: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  fullName: '', designation: 'Internal Auditor', icpauNo: '', supervisor: '', phone: '', email: '',
  confTreasurer: '', refPrefix: 'CUC-IA', nextRefNo: 1, usePreparedBy: true, autoUpdate: true,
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
export function numericCols(g: Grid): boolean[] {
  return g.headers.map((h, c) => {
    const vals = g.rows.map((r) => (r[c] ?? '').trim()).filter(Boolean);
    if (!vals.length || !vals.every(isNum)) return false;
    if (NOT_MONEY.test(h) && !MONEY.test(h)) return false;
    if (MONEY.test(h)) return true;
    return vals.some((v) => /[,()]/.test(v) || Math.abs(parseAmount(v) ?? 0) >= 1000);
  });
}

/** Column totals (null for columns that are not money). */
export function gridTotals(g: Grid): (number | null)[] {
  const num = numericCols(g);
  return g.headers.map((_, c) => (num[c] ? g.rows.reduce((a, r) => a + (parseAmount(r[c] ?? '') ?? 0), 0) : null));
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
      if (!f.rating) needs.push('Risk rating');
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
  }
  const findings = a.findings.filter((f) => kobs.some((k) => k.id === f.id));
  // "Uganda Union Mission" is no longer part of the report: drop the unused default distribution row.
  const distribution = a.distribution.filter((d) => !(d.role === 'Uganda Union Mission Auditor' && !d.recipient && !d.date && !d.ack));
  return { ...a, keyObservations: kobs, findings, distribution };
}

export const AREA_CHOICES = ['', ...AUDIT_AREAS];

/** "Deadline: within 30 days of this report" / "Deadline: next audit cycle". */
export function deadlineText(due: string): string {
  const d = clean(due);
  if (!d) return '';
  if (/cycle|next|month|immediate/i.test(d) && !/^\d/.test(d)) return d.charAt(0).toLowerCase() + d.slice(1);
  return `within ${d}${/report/i.test(d) ? '' : ' of this report'}`;
}
