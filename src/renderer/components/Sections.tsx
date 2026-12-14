// Editors for report Sections 1–4 and 6–8 (Section 5 is the Finding Composer).
import type { Audit, Meta, ScopeRow, AmountRow, TitheRow, ControlRow, ComplianceRow, DistributionRow } from '../model';
import { fmtUGX, sum, ratingCounts, setCustom, gridMainTotal, type Grid } from '../model';
import { AUDIT_AREAS, CONTROL_GROUPS, COMPLIANCE_GROUPS, OPINIONS, RATINGS, STANDARDS, MONTHS } from '../data/library';
import { EditableTable, Field, Text, Area, Section, Select } from './ui';
import { KeyObservationsEditor } from './KeyObservations';
import { Include } from './ReportParts';

type Upd = (fn: (a: Audit) => Audit) => void;

/** Props that let a table switch to the exact pasted shape. */
const pasteable = (audit: Audit, update: Upd, key: string, totals = false) => ({
  custom: audit.custom?.[key],
  onCustom: (g: Grid | null) => update((a) => setCustom(a, key, g)),
  totals,
});

/** Totals that follow the pasted table when there is one. */
export function moneyTotals(a: Audit) {
  const tIn = a.custom?.income ? gridMainTotal(a.custom.income) : sum(a.income.map((r) => r.amount));
  const tEx = a.custom?.expenditure ? gridMainTotal(a.custom.expenditure) : sum(a.expenditure.map((r) => r.amount));
  return { tIn, tEx };
}

export function Section1({ audit, update }: { audit: Audit; update: Upd }) {
  const m = audit.meta;
  const set = (k: keyof Meta) => (v: string) => update((a) => ({ ...a, meta: { ...a.meta, [k]: v } }));
  const F = (label: string, k: keyof Meta, ph?: string) => <Field label={label}><Text value={m[k]} onChange={set(k)} placeholder={ph} /></Field>;
  return (
    <>
      <Section kicker="Report details" title="Church, period and audit team">
        <Include audit={audit} update={update} keys={['engagement', 'standards', 'scope']} />
        <div className="sub-head">Audit entity</div>
        <div className="grid2">
          {F('Church name', 'churchName', 'e.g. Kaleerwe SDA Church')}
          {F('Physical address', 'address')}
          {F('District / region', 'district')}
          {F('Registration no.', 'regNo')}
          {F('NGO Bureau no.', 'ngoNo')}
          {F('Church Treasurer', 'treasurer')}
          {F('Board Chairperson', 'chairperson')}
          {F('Field visit dates', 'fieldVisit')}
          {F('Audit period from', 'periodFrom', 'DD/MM/YYYY')}
          {F('Audit period to', 'periodTo', 'DD/MM/YYYY')}
        </div>
        <div className="sub-head">Audit team</div>
        <div className="grid2">
          {F('Lead auditor', 'leadAuditor')}
          {F('ICPAU membership no.', 'icpauNo')}
          {F('Supporting auditors', 'supportingAuditors')}
          {F('Audit supervisor', 'supervisor')}
          {F('Conference Treasurer', 'confTreasurer')}
          {F('Prepared by', 'preparedBy')}
          <Field label="Auditor’s designation"><Text value={m.auditorDesignation ?? ''} onChange={set('auditorDesignation')} placeholder="Conference Internal Auditor" /></Field>
          {F('Report reference no.', 'refNo', 'CUC-IA-2026-001')}
          {F('Report date', 'reportDate', 'DD/MM/YYYY')}
        </div>
      </Section>
      <Section kicker="Report details" title="Audit standards and basis">
        <ul className="plain-list">{STANDARDS.map((s) => <li key={s}>{s}</li>)}</ul>
      </Section>
      <Section kicker="Report details" title="Scope of the audit">
        <EditableTable<ScopeRow>
          cols={[
            { key: 'area', label: 'Audit area / financial cycle', width: '42%' },
            { key: 'included', label: 'Included in scope', width: '18%', kind: 'select', options: ['Yes', 'No', 'Partly', ''] },
            { key: 'remarks', label: 'Remarks / limitation' },
          ]}
          rows={audit.scope}
          onChange={(scope) => update((a) => ({ ...a, scope }))} {...pasteable(audit, update, 'scope')}
          blank={() => ({ area: '', included: 'Yes', remarks: '' })}
        />
      </Section>
    </>
  );
}

export function Section2({ audit, update, openFinding, part }: { audit: Audit; update: Upd; openFinding: (id: string) => void; part: 'summary' | 'findings' }) {
  const counts = ratingCounts(audit);
  if (part === 'findings') return (
    <Section kicker="Findings" title="Audit findings">
      <Include audit={audit} update={update} keys={['findings', 'ratingInFindings', 'lossSummary']} />
      <p className="muted">Choose each issue and its condition, cause, risk and action from the dropdowns. Each finding prints under its heading (Church Board Minutes, Financial Reports, Internal Controls…) in the landscape findings table. Open a finding to adjust its wording, heading, amount or evidence.</p>
      <KeyObservationsEditor audit={audit} update={update} openFinding={openFinding} />
    </Section>
  );
  return (
    <>
      <Include audit={audit} update={update} keys={['opinion', 'ratings', 'keyObs']} />
      <Section kicker="Summary" title="Overall audit opinion">
        <div className="choice-grid">
          {OPINIONS.map((o) => (
            <button key={o.id} className={`choice ${audit.opinion === o.id ? 'on' : ''}`} onClick={() => update((a) => ({ ...a, opinion: o.id }))}>
              <b>{o.label}</b><span>{o.text.slice(0, 92)}…</span>
            </button>
          ))}
        </div>
        <p className="muted">The choice prints as a ✓ in the summary and fills the formal opinion text.</p>
      </Section>
      <Section kicker="Summary" title="Summary of findings by risk rating">
        <p className="muted">Counted automatically from the findings. Set each finding’s rating and the “Repeated” tick in Finding detail.</p>
        <table className="edit-table">
          <thead><tr><th>Risk rating</th><th className="num">No. found</th><th className="num">No. repeated</th><th>Action within</th></tr></thead>
          <tbody>{RATINGS.map((r, i) => <tr key={r.id}><td><b>{r.short}</b></td><td className="num">{counts[i].found}</td><td className="num">{counts[i].repeated}</td><td>{r.within}</td></tr>)}</tbody>
        </table>
      </Section>
    </>
  );
}

export function Section3({ audit, update }: { audit: Audit; update: Upd }) {
  const { tIn, tEx } = moneyTotals(audit);
  const tCol = sum(audit.tithe.map((r) => r.collected));
  const tRem = sum(audit.tithe.map((r) => r.remitted));
  const amountCols = (first: string) => [
    { key: 'category' as const, label: first },
    { key: 'amount' as const, label: 'Actual (UGX)', width: '34%', kind: 'amount' as const },
  ];
  return (
    <>
      <Include audit={audit} update={update} keys={['income', 'tithe']} />
      <Section kicker="Financial overview" title="Income analysis">
        <EditableTable<AmountRow> cols={amountCols('Income category')} rows={audit.income}
          onChange={(income) => update((a) => ({ ...a, income }))} {...pasteable(audit, update, 'income', true)} blank={() => ({ category: '', amount: null })}
          footer={<tr><td><b>TOTAL INCOME</b></td><td className="num"><b>{fmtUGX(tIn)}</b></td><td /></tr>} />
      </Section>
      <Section kicker="Financial overview" title="Expenditure analysis">
        <EditableTable<AmountRow> cols={amountCols('Expenditure category')} rows={audit.expenditure}
          onChange={(expenditure) => update((a) => ({ ...a, expenditure }))} {...pasteable(audit, update, 'expenditure', true)} blank={() => ({ category: '', amount: null })}
          footer={<>
            <tr><td><b>TOTAL EXPENDITURE</b></td><td className="num"><b>{fmtUGX(tEx)}</b></td><td /></tr>
            <tr><td><b>NET SURPLUS / (DEFICIT)</b></td><td className="num"><b>{fmtUGX(tIn - tEx)}</b></td><td /></tr>
          </>} />
        {(audit.custom?.income || audit.custom?.expenditure) && <p className="muted">Net surplus / (deficit) uses the Actual column of a pasted table (or its last amount column): UGX {fmtUGX(tIn - tEx) || '0'}.</p>}
      </Section>
      <Section kicker="Financial overview" title="Tithe remittance compliance schedule">
        <EditableTable<TitheRow>
          cols={[
            { key: 'month', label: 'Month', readOnly: true, width: '28%' },
            { key: 'collected', label: 'Tithe collected (UGX)', kind: 'amount' },
            { key: 'remitted', label: 'Amount remitted (UGX)', kind: 'amount' },
          ]}
          fixedRows
          {...pasteable(audit, update, 'tithe', true)}
          rows={audit.tithe}
          onChange={(rows) => update((a) => ({
            ...a,
            // Pasted rows fill January–December in order; a pasted month name is kept only if it is a real month.
            tithe: MONTHS.map((month, i) => ({ month, collected: rows[i]?.collected ?? null, remitted: rows[i]?.remitted ?? null })),
          }))}
          blank={() => ({ month: '', collected: null, remitted: null })}
          footer={<tr><td><b>TOTAL</b></td><td className="num"><b>{fmtUGX(tCol)}</b></td><td className="num"><b>{fmtUGX(tRem)}</b></td></tr>}
        />
        <p className="muted">GC Working Policy: tithe is remitted to the Conference within 30 days of month end. Unremitted so far: UGX {fmtUGX(tCol - tRem) || '0'}.</p>
      </Section>
    </>
  );
}

const RISK_LEVELS = ['', 'High', 'Medium', 'Low'];

export function Section4({ audit, update }: { audit: Audit; update: Upd }) {
  return (
    <Section kicker="Checklists" title="Internal controls assessment">
      <Include audit={audit} update={update} keys={['controls']} />
      <p className="muted">S = Satisfactory · NI = Needs improvement · U = Unsatisfactory · NA = Not applicable. Paste columns: Control activity | Rating | Risk level, or Group | Control activity | Rating | Risk level.</p>
      <EditableTable<ControlRow>
        cols={[
          { key: 'group', label: 'Group', width: '24%', kind: 'select', options: [...CONTROL_GROUPS] },
          { key: 'activity', label: 'Control activity' },
          { key: 'rating', label: 'Rating', width: '12%', kind: 'select', options: ['', 'S', 'NI', 'U', 'NA'] },
          { key: 'risk', label: 'Risk level', width: '13%', kind: 'select', options: RISK_LEVELS },
        ]}
        rows={audit.controls}
        onChange={(controls) => update((a) => ({ ...a, controls: controls.map(fixGroup(CONTROL_GROUPS)) }))} {...pasteable(audit, update, 'controls')}
        blank={() => ({ group: CONTROL_GROUPS[0], activity: '', rating: '', risk: '' })}
      />
    </Section>
  );
}

/** When a pasted row has no recognised group in column 1, treat it as Activity | Rating | Risk. */
function fixGroup<T extends { group: string }>(groups: readonly string[]) {
  return (r: T): T => {
    if (groups.includes(r.group)) return r;
    const vals = Object.values(r) as string[];
    const keys = Object.keys(r);
    const shifted = { ...r } as Record<string, string>;
    shifted[keys[0]] = groups[0];
    for (let i = 1; i < keys.length; i++) shifted[keys[i]] = vals[i - 1] ?? '';
    return shifted as unknown as T;
  };
}

export function Section6({ audit, update }: { audit: Audit; update: Upd }) {
  return (
    <Section kicker="Checklists" title="Statutory and SDA compliance checklist">
      <Include audit={audit} update={update} keys={['compliance']} />
      <p className="muted">Paste columns: Compliance requirement | Compliant, or Group | Compliance requirement | Compliant.</p>
      <EditableTable<ComplianceRow>
        cols={[
          { key: 'group', label: 'Group', width: '26%', kind: 'select', options: [...COMPLIANCE_GROUPS] },
          { key: 'requirement', label: 'Compliance requirement' },
          { key: 'status', label: 'Compliant', width: '14%', kind: 'select', options: ['', 'Yes', 'No', 'NA'] },
        ]}
        rows={audit.compliance}
        onChange={(compliance) => update((a) => ({ ...a, compliance: compliance.map(fixGroup(COMPLIANCE_GROUPS)) }))} {...pasteable(audit, update, 'compliance')}
        blank={() => ({ group: COMPLIANCE_GROUPS[0], requirement: '', status: '' })}
      />
    </Section>
  );
}

export function Section7({ audit, update }: { audit: Audit; update: Upd }) {
  return (
    <>
      <Include audit={audit} update={update} keys={['signatures', 'distribution', 'verse']} />
      <Section kicker="Optional sign-off" title="Auditor’s formal opinion">
        <Field label="Opinion (same as in Summary)">
          <Select value={audit.opinion} onChange={(v) => update((a) => ({ ...a, opinion: v }))} options={[{ value: '', label: '— choose —' }, ...OPINIONS.map((o) => ({ value: o.id, label: o.label }))]} />
        </Field>
        <Field label="Basis for opinion">
          <Area rows={5} value={audit.basisForOpinion} onChange={(v) => update((a) => ({ ...a, basisForOpinion: v }))} placeholder="Explain the matters that led to a qualified, adverse or disclaimer opinion." />
        </Field>
      </Section>
      <Section kicker="Optional sign-off" title="Signature block">
        <p className="muted">Names come from Report details (Prepared by, Conference Treasurer, Board Chairperson). Signatures and dates print as blank lines for signing.</p>
      </Section>
    </>
  );
}

export function Section8({ audit, update }: { audit: Audit; update: Upd }) {
  return (
    <Section kicker="Optional sign-off" title="Report distribution and action tracking log">
      <EditableTable<DistributionRow>
        cols={[
          { key: 'recipient', label: 'Recipient' },
          { key: 'role', label: 'Role / position', width: '30%' },
          { key: 'date', label: 'Date issued', width: '14%' },
          { key: 'mode', label: 'Mode', width: '13%', kind: 'select', options: ['', 'Hand delivery', 'Email', 'Courier', 'Meeting'] },
          { key: 'ack', label: 'Signature / ack.', width: '14%' },
        ]}
        rows={audit.distribution}
        onChange={(distribution) => update((a) => ({ ...a, distribution }))} {...pasteable(audit, update, 'distribution')}
        blank={() => ({ recipient: '', role: '', date: '', mode: '', ack: '' })}
      />
    </Section>
  );
}

export const AREA_OPTIONS = [...AUDIT_AREAS];
