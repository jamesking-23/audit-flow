// Section 5 — Detailed findings. Each finding comes from a 2.3 key observation: standard issues fill
// themselves (with area, rating, owner and due date added); custom-typed items are written here.
import type { Audit, EvidenceRow, FindingView } from '../model';
import { fmtUGX, sum, findingRef, setCustom, findingsView, patchFinding, AREA_CHOICES, parseAmount } from '../model';
import { CATEGORIES } from '../data/keyObservations';
import { RATINGS, DUE_BY_RATING, type Rating } from '../data/library';
import { Field, Select, EditableTable } from './ui';
import { Icon } from './Icon';

type Upd = (fn: (a: Audit) => Audit) => void;

export function Composer({ audit, update, current, setCurrent, goTo23 }: {
  audit: Audit; update: Upd; current: string | null; setCurrent: (id: string | null) => void; goTo23: () => void;
}) {
  const view = findingsView(audit);
  const idx = Math.max(0, view.findIndex((f) => f.id === current));
  const f = view[idx];
  if (!f) {
    return (
      <div className="empty">
        <Icon name="new" size={40} />
        <h2>No findings yet</h2>
        <p className="muted">Findings come from the key observations. Add an issue in <b>Findings</b> and it appears here with its full detail.</p>
        <button className="btn primary" onClick={goTo23}>Go to Findings</button>
      </div>
    );
  }
  const set = (patch: Parameters<typeof patchFinding>[2]) => update((a) => patchFinding(a, f.id, patch));

  return (
    <div className="composer">
      <div className="finding-tabs">
        {view.map((x, i) => (
          <button key={x.id} className={`ftab ${x.id === f.id ? 'on' : ''}`} onClick={() => setCurrent(x.id)} title={x.title}>
            <span className={`dot r-${x.rating.toLowerCase()}`} />F{String(i + 1).padStart(3, '0')}{x.needs.length > 0 && <span className="needs-dot" aria-label="Needs wording" />}
          </button>
        ))}
      </div>
      <div className="editor-head">
        <div><div className="kicker">SECTION 5 · FINDING {idx + 1} · {findingRef(audit, idx)}</div><h2>{f.title || 'Untitled issue'}</h2></div>
        <div className="grow" />
        <button className="btn ghost" onClick={goTo23}><Icon name="back" size={16} />Edit in Findings</button>
      </div>
      <p className="muted small">{f.customIssue
        ? 'This issue was typed in Findings, so write its detailed wording here.'
        : 'Filled from the dropdown picks in Findings. Change any wording below; your changes are used in the report.'}</p>

      {f.needs.length > 0 && (
        <div className="needs">
          <b>Type the Section 5 wording for:</b>
          <ul>{f.needs.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}

      <div className="grid2">
        <Field label={`Audit area / financial cycle${f.customIssue && !f.area ? ' *' : ''}`}>
          <Select value={f.area} onChange={(area) => set({ area })} options={AREA_CHOICES.map((a) => ({ value: a, label: a || 'Choose…' }))} />
        </Field>
        <Field label={`Risk rating${f.needs.includes('Risk rating') ? ' *' : ''}`}>
          <Select value={f.needs.includes('Risk rating') ? '' : f.rating} onChange={(v) => v && set({ rating: v as Rating, due: DUE_BY_RATING[v as Rating] })}
            options={[...(f.needs.includes('Risk rating') ? [{ value: '', label: 'Choose…' }] : []), ...RATINGS.map((r) => ({ value: r.id, label: `${r.short} · ${r.within}` }))]} />
        </Field>
      </div>

      <div className="grid2">
        <Field label="Report heading">
          <Select value={f.category || ''} onChange={(category) => set({ category })} options={[...CATEGORIES, ...(f.category && !CATEGORIES.includes(f.category as never) ? [f.category] : [])]} />
        </Field>
        <div className="grid2 tight">
          <Field label="Amount involved (UGX)"><input className="input" value={f.amount ? fmtUGX(f.amount) : ''} placeholder="Optional" onChange={(e) => set({ amount: parseAmount(e.target.value) })} /></Field>
          <Field label="Amount label"><input className="input" value={f.amountLabel ?? ''} placeholder="Financial loss" onChange={(e) => set({ amountLabel: e.target.value })} /></Field>
        </div>
      </div>
      <DetailText f={f} field="condition" label="Condition" set={set} rows={3} />
      <DetailText f={f} field="cause" label="Cause" set={set} />
      <DetailText f={f} field="risk" label="Risk" set={set} />
      <DetailText f={f} field="action" label="Action required" set={set} />
      <div className="grid2">
        <Field label="Responsible owner"><input className="input" value={f.owner} onChange={(e) => set({ owner: e.target.value })} /></Field>
        <Field label="Due"><input className="input" value={f.due} onChange={(e) => set({ due: e.target.value })} /></Field>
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
          <textarea className="input" rows={3} value={f.response} onChange={(e) => set({ response: e.target.value })} />
        </Field>
      )}
    </div>
  );
}

/** A Section 5 text that starts as the 2.3 wording; typing here makes it Section 5's own. */
function DetailText({ f, field, label, set, rows = 3 }: {
  f: FindingView; field: 'condition' | 'cause' | 'risk' | 'action'; label: string;
  set: (p: Partial<Record<'condition' | 'cause' | 'risk' | 'action', string>>) => void; rows?: number;
}) {
  const edited = f.edited[field];
  const fallback = f.from23[field];
  return (
    <div className="field">
      <div className="row">
        <span className="field-label grow">{label}</span>
        <span className={`tag ${edited ? 'own' : ''}`}>{edited ? 'Your wording' : fallback ? 'From dropdowns' : 'Type here'}</span>
        {edited && fallback && <button className="link-btn plain" onClick={() => set({ [field]: '' })}>Use dropdown wording</button>}
      </div>
      <textarea className="input" rows={rows} value={edited ? f[field].trim() === '' ? '' : f[field] : fallback}
        placeholder={`Write the ${label.toLowerCase()} for Section 5`}
        onChange={(e) => {
          const v = e.target.value;
          // Keep following 2.3 until the text actually differs from it. Clearing the box keeps it empty.
          set({ [field]: v === fallback ? '' : v || ' ' });
        }} />
    </div>
  );
}
