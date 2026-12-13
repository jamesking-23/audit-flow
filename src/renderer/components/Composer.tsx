// Section 5 — Finding Composer. The auditor types a title and condition; everything else
// fills from the CUC library and can be refined with coded dropdowns.
import { useMemo, useState } from 'react';
import type { Audit, Finding, EvidenceRow } from '../model';
import { fmtUGX, sum, findingRef, setCustom } from '../model';
import { AUDIT_AREAS, RATINGS, CAUSES, RISKS, ACTIONS, OBSERVATIONS, DUE_BY_RATING, type Rating } from '../data/library';
import { Field, Area, Select, EditableTable } from './ui';
import { Icon } from './Icon';

type Upd = (fn: (a: Audit) => Audit) => void;

export function Composer({ audit, update, current, setCurrent }: { audit: Audit; update: Upd; current: string | null; setCurrent: (id: string | null) => void }) {
  const idx = Math.max(0, audit.findings.findIndex((f) => f.id === current));
  const f = audit.findings[idx];
  if (!f) {
    return (
      <div className="empty">
        <Icon name="new" size={40} />
        <h2>No findings yet</h2>
        <p className="muted">Click <b>New finding</b> on the Findings tab, or pick a standard observation from the library.</p>
      </div>
    );
  }
  const set = (patch: Partial<Finding>) => update((a) => ({ ...a, findings: a.findings.map((x) => (x.id === f.id ? { ...x, ...patch } : x)) }));
  return (
    <div className="composer">
      <div className="finding-tabs">
        {audit.findings.map((x, i) => (
          <button key={x.id} className={`ftab ${x.id === f.id ? 'on' : ''}`} onClick={() => setCurrent(x.id)} title={x.title}>
            <span className={`dot r-${x.rating.toLowerCase()}`} />F{String(i + 1).padStart(3, '0')}
          </button>
        ))}
      </div>
      <div className="editor-head">
        <div><div className="kicker">SECTION 5 · FINDING {idx + 1} · {findingRef(audit, idx)}</div><h2>Finding composer</h2></div>
      </div>
      <div className="card">
        <TitleInput value={f.title} onType={(title) => set({ title })} onPick={(o) => set({
          title: o.title, area: o.area, rating: o.rating, cause: o.cause, risk: o.risk, action: o.action, owner: o.owner, due: DUE_BY_RATING[o.rating],
        })} />
        <Field label="Condition (what was observed during the audit?) *">
          <Area rows={3} value={f.condition} onChange={(condition) => set({ condition })} placeholder="Describe what you found, with amounts and dates where possible." />
        </Field>
      </div>
      <div className="kicker ok"><Icon name="check" size={14} /> STANDARD PARAMETERS · EDITABLE</div>
      <div className="grid2">
        <Field label="Audit area / financial cycle"><Select value={f.area} onChange={(area) => set({ area })} options={[...AUDIT_AREAS]} /></Field>
        <Field label="Risk rating">
          <Select value={f.rating} onChange={(v) => set({ rating: v as Rating, due: DUE_BY_RATING[v as Rating] })}
            options={RATINGS.map((r) => ({ value: r.id, label: `${r.short} · ${r.within}` }))} />
        </Field>
      </div>
      <CodedText label="Cause (root cause taxonomy)" list={CAUSES} value={f.cause} onChange={(cause) => set({ cause })} />
      <CodedText label="Risk / audit implication" list={RISKS} value={f.risk} onChange={(risk) => set({ risk })} />
      <div className="field">
        <span className="field-label">Action required (corrective recommendation)</span>
        <div className="row">
          <select className="input" style={{ flex: 2 }} value={codeOf(ACTIONS, f.action)} onChange={(e) => {
            const a = ACTIONS.find((x) => x.code === e.target.value);
            if (a) set({ action: a.text, owner: a.owner });
          }}>
            <option value="">Custom — written below</option>
            {ACTIONS.map((a) => <option key={a.code} value={a.code}>{a.code}: {cut(a.text)}</option>)}
          </select>
          <input className="input" style={{ flex: 1 }} aria-label="Responsible owner" placeholder="Owner" value={f.owner} onChange={(e) => set({ owner: e.target.value })} />
          <input className="input" style={{ flex: 1 }} aria-label="Due" placeholder="Due" value={f.due} onChange={(e) => set({ due: e.target.value })} />
        </div>
        <Area rows={2} value={f.action} onChange={(action) => set({ action })} />
      </div>
      <label className="check"><input type="checkbox" checked={f.repeated} onChange={(e) => set({ repeated: e.target.checked })} /> Repeated from the previous audit</label>
      <div className="row">
        <button className={`btn dashed ${f.showEvidence ? 'on' : ''}`} onClick={() => set({ showEvidence: !f.showEvidence })}><Icon name="clip" size={16} />{f.showEvidence ? 'Remove evidence schedule' : 'Add evidence schedule'}</button>
        <button className={`btn dashed ${f.showResponse ? 'on' : ''}`} onClick={() => set({ showResponse: !f.showResponse })}><Icon name="chat" size={16} />{f.showResponse ? 'Remove management response' : 'Add management response'}</button>
      </div>
      {f.showEvidence && (
        <div className="card">
          <div className="sub-head">Evidence schedule</div>
          <EditableTable<EvidenceRow>
            cols={[{ key: 'date', label: 'Date', width: '20%' }, { key: 'description', label: 'Item / voucher description' }, { key: 'amount', label: 'Amount (UGX)', width: '26%', kind: 'amount' }]}
            rows={f.evidence}
            onChange={(evidence) => set({ evidence })}
            custom={audit.custom?.[`ev:${f.id}`]}
            onCustom={(g) => update((a) => setCustom(a, `ev:${f.id}`, g))}
            totals
            blank={() => ({ date: '', description: '', amount: null })}
            footer={<tr><td /><td><b>TOTAL</b></td><td className="num"><b>{fmtUGX(sum(f.evidence.map((e) => e.amount)))}</b></td><td /></tr>}
          />
        </div>
      )}
      {f.showResponse && (
        <Field label="Agreed action / management response (Church Board or Treasurer)">
          <Area rows={3} value={f.response} onChange={(response) => set({ response })} />
        </Field>
      )}
    </div>
  );
}

const cut = (t: string) => (t.length > 70 ? `${t.slice(0, 68)}…` : t);
const codeOf = (list: { code: string; text: string }[], text: string) => list.find((x) => x.text === text)?.code ?? '';

function CodedText({ label, list, value, onChange }: { label: string; list: { code: string; text: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <select className="input" value={codeOf(list, value)} onChange={(e) => { const x = list.find((l) => l.code === e.target.value); if (x) onChange(x.text); }}>
        <option value="">Custom — written below</option>
        {list.map((x) => <option key={x.code} value={x.code}>{x.code}: {cut(x.text)}</option>)}
      </select>
      <Area rows={2} value={value} onChange={onChange} />
    </div>
  );
}

function TitleInput({ value, onType, onPick }: { value: string; onType: (v: string) => void; onPick: (o: (typeof OBSERVATIONS)[number]) => void }) {
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    return OBSERVATIONS.filter((o) => o.title !== value && words.every((w) => o.title.toLowerCase().includes(w) || o.area.toLowerCase().includes(w))).slice(0, 8);
  }, [value]);
  return (
    <div className="field" style={{ position: 'relative' }}>
      <span className="field-label">Finding title *</span>
      <input className="input" value={value} placeholder="Start typing, e.g. bank, voucher, budget" onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onChange={(e) => { onType(e.target.value); setOpen(true); }} />
      {open && matches.length > 0 && (
        <div className="suggest" role="listbox">
          {matches.map((o) => (
            <button key={o.title} role="option" aria-selected={false} onMouseDown={(e) => { e.preventDefault(); onPick(o); setOpen(false); }}>
              <span className={`dot r-${o.rating.toLowerCase()}`} /><span className="grow">{o.title}</span><span className="muted small">{o.area}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
