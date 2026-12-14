// Editors for the CUC internal audit report parts: report contents (which sections print),
// addressee and letter, trust funds schedule, clarification of irregularities and the sign-off.
import type { Audit, Letter, TrustRow, Clarification, SectionKey } from '../model';
import {
  SECTION_LIST, DEFAULT_SECTIONS, isOn, defaultLetter, DEFAULT_TRUST_TEXT, DEFAULT_CLARIFICATION,
  TRUST_FUNDS, trustSummary, localFunds, fmtUGX, parseAmount,
} from '../model';
import { EditableTable, Field, Text, Area, Section } from './ui';

type Upd = (fn: (a: Audit) => Audit) => void;

/** Turn report parts on or off. */
export const setOn = (a: Audit, keys: SectionKey[], v: boolean): Audit =>
  ({ ...a, sections: { ...DEFAULT_SECTIONS, ...(a.sections ?? {}), ...Object.fromEntries(keys.map((k) => [k, v])) } });

/** "Include in report" ticks shown at the top of each editor. */
export function Include({ audit, update, keys }: { audit: Audit; update: Upd; keys: SectionKey[] }) {
  return (
    <div className="include-bar">
      <span className="include-label">Include in report</span>
      {keys.map((k) => {
        const s = SECTION_LIST.find((x) => x.key === k)!;
        return (
          <label key={k} className="include-item">
            <input type="checkbox" checked={isOn(audit, k)} onChange={(e) => update((a) => setOn(a, [k], e.target.checked))} />
            {s.label}
          </label>
        );
      })}
    </div>
  );
}

/** Full list of report parts, grouped, with presets. */
export function ContentsEditor({ audit, update }: { audit: Audit; update: Upd }) {
  const groups = [...new Set(SECTION_LIST.map((s) => s.group))];
  const all = SECTION_LIST.map((s) => s.key);
  return (
    <Section kicker="Report contents" title="Choose what goes into the report"
      actions={<div className="row">
        <button className="btn sm" onClick={() => update((a) => ({ ...a, sections: { ...DEFAULT_SECTIONS } }))}>CUC internal audit layout</button>
        <button className="btn sm" onClick={() => update((a) => setOn(a, all as SectionKey[], true))}>Include everything</button>
      </div>}>
      <p className="muted">Ticked parts print in the report, the PDF and the Word file. Unticked parts keep their content, so you can bring them back at any time. The findings print on landscape pages; everything else is portrait.</p>
      <div className="contents-grid">
        {groups.map((g) => (
          <div key={g} className="contents-group">
            <div className="sub-head">{g}</div>
            {SECTION_LIST.filter((s) => s.group === g).map((s) => (
              <label key={s.key} className="contents-item">
                <input type="checkbox" checked={isOn(audit, s.key)} onChange={(e) => update((a) => setOn(a, [s.key], e.target.checked))} />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}

const useLetter = (audit: Audit, update: Upd) => {
  const l = audit.letter ?? defaultLetter();
  const set = (k: keyof Letter) => (v: string) => update((a) => ({ ...a, letter: { ...(a.letter ?? defaultLetter()), [k]: v } }));
  return { l, set };
};

/** Addressee, date and the introduction to the findings. */
export function LetterEditor({ audit, update }: { audit: Audit; update: Upd }) {
  const { l, set } = useLetter(audit, update);
  return (
    <Section kicker="Opening" title="Addressee and introduction">
      <Include audit={audit} update={update} keys={['title', 'addressee']} />
      <div className="grid2">
        <Field label="Addressed to (one line each)"><Area rows={3} value={l.addressee} onChange={set('addressee')} /></Field>
        <Field label="Report date (blank = date report issued)"><Text value={l.date} onChange={set('date')} placeholder="e.g. 14 December 2026" /></Field>
      </div>
      <Field label="Introduction above the findings table"><Area rows={3} value={l.intro} onChange={set('intro')} /></Field>
      <p className="muted small">The church name and the audit period from Report details print as the title, repeated at the top of every page.</p>
    </Section>
  );
}

/** Closing statement, appreciation, signed-by and copies. */
export function SignoffEditor({ audit, update }: { audit: Audit; update: Upd }) {
  const { l, set } = useLetter(audit, update);
  return (
    <Section kicker="Closing" title="Closing statement and sign-off">
      <Include audit={audit} update={update} keys={['closing', 'signoff']} />
      <Field label="Closing statement"><Area rows={3} value={l.closing} onChange={set('closing')} /></Field>
      <Field label="Appreciation"><Area rows={2} value={l.appreciation} onChange={set('appreciation')} /></Field>
      <div className="grid2">
        <Field label="Signed by (blank = Prepared by)"><Text value={l.signedBy} onChange={set('signedBy')} /></Field>
        <Field label="Team / office"><Text value={l.team} onChange={set('team')} /></Field>
      </div>
      <Field label="Copies to (one per line, printed as cc.)"><Area rows={3} value={l.cc} onChange={set('cc')} /></Field>
    </Section>
  );
}

/** Trust funds collected and remitted, per fund and year. */
export function TrustEditor({ audit, update }: { audit: Audit; update: Upd }) {
  const rows = audit.trustFunds ?? [];
  const tt = audit.trustText ?? DEFAULT_TRUST_TEXT;
  const setT = (k: keyof typeof tt) => (v: string) => update((a) => ({ ...a, trustText: { ...(a.trustText ?? DEFAULT_TRUST_TEXT), [k]: v } }));
  const s = trustSummary(audit);
  const lastYear = rows.length ? rows[rows.length - 1].year : '';
  const addFunds = () => update((a) => ({ ...a, trustFunds: [...(a.trustFunds ?? []), ...TRUST_FUNDS.slice(0, 8).map((f) => ({ fund: f, year: lastYear, collections: null, remittances: null }))] }));
  return (
    <Section kicker="Policy compliance" title="Trust funds collections and remittance">
      <Include audit={audit} update={update} keys={['trust']} />
      <p className="muted">One row per fund per year. Outstanding = collections − remittances. Rows for each year print as their own table, with a summary by year when there is more than one.</p>
      <EditableTable<TrustRow>
        cols={[
          { key: 'fund', label: 'Fund', width: '34%' },
          { key: 'year', label: 'Year', width: '12%' },
          { key: 'collections', label: 'Collections (UGX)', kind: 'amount' },
          { key: 'remittances', label: 'Remittances (UGX)', kind: 'amount' },
        ]}
        rows={rows}
        onChange={(r) => update((a) => ({ ...a, trustFunds: r.map((x) => ({ ...x, collections: typeof x.collections === 'string' ? parseAmount(x.collections) : x.collections, remittances: typeof x.remittances === 'string' ? parseAmount(x.remittances) : x.remittances })) }))}
        blank={() => ({ fund: '', year: lastYear, collections: null, remittances: null })}
        pasteLabel="Paste from Excel"
        footer={<tr><td className="r-bold">Total</td><td /><td className="num">{fmtUGX(s.collections)}</td><td className="num">{fmtUGX(s.remittances)}</td><td /></tr>}
      />
      <div className="row"><button className="btn sm" onClick={addFunds}>Add the usual trust funds</button><span className="muted small">Outstanding: <b>UGX {fmtUGX(s.outstanding)}</b></span></div>
      <Field label="Observation text"><Area rows={2} value={tt.intro} onChange={setT('intro')} /></Field>
      <div className="grid2">
        <Field label="Risk / implication (one per line)"><Area rows={5} value={tt.risks} onChange={setT('risks')} /></Field>
        <Field label="Recommendation (one per line)"><Area rows={5} value={tt.recommendations} onChange={setT('recommendations')} /></Field>
      </div>
    </Section>
  );
}

/** Clarification of irregularities and the local church funds analysis. */
export function ClarificationEditor({ audit, update }: { audit: Audit; update: Upd }) {
  const c = audit.clarification ?? DEFAULT_CLARIFICATION;
  const set = <K extends keyof Clarification>(k: K) => (v: Clarification[K]) => update((a) => ({ ...a, clarification: { ...(a.clarification ?? DEFAULT_CLARIFICATION), [k]: v } }));
  const num = (k: 'totalCollections' | 'trustRemitted' | 'notDeclared' | 'notBanked', label: string) => (
    <Field label={label}><Text value={c[k] === null ? '' : fmtUGX(c[k])} onChange={(v) => set(k)(parseAmount(v))} placeholder="UGX" /></Field>
  );
  const lf = localFunds(c);
  return (
    <Section kicker="Findings" title="Clarification of financial irregularities">
      <Include audit={audit} update={update} keys={['clarification']} />
      <Field label="What was done to get clarification">
        <Area rows={2} value={c.text} onChange={set('text')} />
      </Field>
      <div className="row">
        <button className="btn sm" onClick={() => set('text')('We contacted the Treasurer in charge to clarify on the above irregularities but we did not receive any response.')}>No response received</button>
        <button className="btn sm" onClick={() => set('text')('We contacted the Treasurer in charge to clarify on the above irregularities and the response is recorded below.')}>Response received</button>
      </div>
      <Field label="Response received (leave blank if none)"><Area rows={2} value={c.response} onChange={set('response')} /></Field>
      <div className="sub-head">Analysis of local church funds received</div>
      <div className="grid2">
        {num('totalCollections', 'Total cash collections')}
        {num('trustRemitted', 'Trust funds remitted')}
        {num('notDeclared', 'Funds not declared')}
        {num('notBanked', 'Funds not banked')}
      </div>
      <p className="muted small">Cash balance at local church: <b>UGX {fmtUGX(lf.cashBalance)}</b> · Balance: <b>UGX {fmtUGX(lf.balance)}</b></p>
      <Field label="Further notes"><Area rows={2} value={c.note} onChange={set('note')} /></Field>
      <div className="grid2">
        <Field label="Risk / implication (one per line)"><Area rows={5} value={c.risks} onChange={set('risks')} /></Field>
        <Field label="Recommendation (one per line)"><Area rows={5} value={c.recommendations} onChange={set('recommendations')} /></Field>
      </div>
    </Section>
  );
}
