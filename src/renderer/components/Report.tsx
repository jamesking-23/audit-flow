// The generated report. Strict output rules: pure black on white, no square brackets,
// blank fields print as clean lines. Used for the live preview, printing and PDF.
import type { ReactNode } from 'react';
import type { Audit } from '../model';
import { clean, fmtUGX, sum, ratingCounts, findingRef, keyObsForReport, findingsView, numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, type Grid } from '../model';
import { RATINGS, STANDARDS, OPINIONS, MANAGEMENT_RESPONSIBILITY, CONTROL_GROUPS, COMPLIANCE_GROUPS } from '../data/library';

const Blank = ({ w = 120 }: { w?: number }) => <span className="r-blank" style={{ width: w }} />;
const V = ({ v, w }: { v?: string; w?: number }) => (clean(v) ? <>{clean(v)}</> : <Blank w={w} />);
const Box = ({ on }: { on: boolean }) => <span className="r-box">{on ? '✓' : ''}</span>;

/** A table pasted from Excel, printed exactly as pasted (amount columns right-aligned and totalled when asked). */
export function GridTable({ grid, totals }: { grid: Grid; totals?: boolean }) {
  const num = numericCols(grid);
  const tot = gridTotals(grid);
  return (
    <table className="r-table">
      <thead><tr>{grid.headers.map((h, i) => <th key={i} className={num[i] ? 'n' : ''}>{clean(h)}</th>)}</tr></thead>
      <tbody>{grid.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={num[j] ? 'n' : ''}>{fmtCell(c, num[j])}</td>)}</tr>)}</tbody>
      {totals && tot.some((t) => t !== null) && (
        <tfoot><tr>{tot.map((t, i) => <td key={i} className={`r-bold ${t !== null ? 'n' : ''}`}>{t !== null ? fmtUGX(t) : i === totalLabelCol(grid) ? 'TOTAL' : ''}</td>)}</tr></tfoot>
      )}
    </table>
  );
}

/** Text that may hold several picked items (one per line): one line prints as is, several as bullets. */
function Lines({ text }: { text: string }) {
  const items = (text ?? '').split('\n').map(clean).filter(Boolean);
  if (items.length <= 1) return <>{items[0] ?? ''}</>;
  return <>{items.map((x, i) => <div key={i} className="r-obs-item">• {x}</div>)}</>;
}

function H({ children }: { children: ReactNode }) { return <h2 className="r-h2">{children}</h2>; }
function H3({ children }: { children: ReactNode }) { return <h3 className="r-h3">{children}</h3>; }

export function Report({ audit, sectionId }: { audit: Audit; sectionId?: string }) {
  const m = audit.meta;
  const church = clean(m.churchName).toUpperCase();
  const cu = audit.custom ?? {};
  const tIn = cu.income ? gridMainTotal(cu.income) : sum(audit.income.map((r) => r.amount));
  const tEx = cu.expenditure ? gridMainTotal(cu.expenditure) : sum(audit.expenditure.map((r) => r.amount));
  const tCol = sum(audit.tithe.map((r) => r.collected));
  const tRem = sum(audit.tithe.map((r) => r.remitted));
  const counts = ratingCounts(audit);
  const fv = findingsView(audit);
  const opinion = OPINIONS.find((o) => o.id === audit.opinion);
  const at = (id: string) => (sectionId === id ? 'r-focus' : undefined);

  return (
    <div className="report">
      {/* Header block */}
      <section className={at('header')} data-sec="header">
        <div className="r-center r-bold">CENTRAL UGANDA CONFERENCE</div>
        <div className="r-center r-bold">SEVENTH-DAY ADVENTIST CHURCH</div>
        <div className="r-title">INTERNAL AUDIT REPORT{church ? ` — ${church}` : ''}</div>
        <table className="r-table r-meta">
          <tbody>
            <tr><th>Audit Period</th><td>From <V v={m.periodFrom} w={90} /> to <V v={m.periodTo} w={90} /></td></tr>
            <tr><th>Report Reference No.</th><td><V v={m.refNo} /></td></tr>
            <tr><th>Prepared by</th><td><V v={m.preparedBy || m.leadAuditor} w={200} /></td></tr>
            <tr><th>Addressee</th><td>Central Uganda Conference Management Committee</td></tr>
            <tr><th>Copy to</th><td>Conference Treasurer | Church Board Chairperson</td></tr>
            <tr><th>Report Date</th><td><V v={m.reportDate} /></td></tr>
            <tr><th>Classification</th><td className="r-bold">CONFIDENTIAL — FOR INTERNAL USE ONLY</td></tr>
          </tbody>
        </table>
      </section>

      {/* Section 1 */}
      <section className={at('s1')} data-sec="s1">
        <H>SECTION 1 — AUDIT ENGAGEMENT DETAILS</H>
        <table className="r-table">
          <thead><tr><th colSpan={2}>Audit Entity Information</th><th colSpan={2}>Audit Team Information</th></tr></thead>
          <tbody>
            {[
              ['Church Name', m.churchName, 'Lead Auditor', m.leadAuditor],
              ['Physical Address', m.address, 'ICPAU Membership No.', m.icpauNo],
              ['District / Region', m.district, 'Supporting Auditors', m.supportingAuditors],
              ['Registration No.', m.regNo, 'Audit Supervisor', m.supervisor],
              ['NGO Bureau No.', m.ngoNo, 'Conference Treasurer', m.confTreasurer],
              ['Church Treasurer', m.treasurer, 'Report Reference No.', m.refNo],
              ['Board Chairperson', m.chairperson, 'Report Issued Date', m.reportDate],
              ['Audit Period', m.periodFrom || m.periodTo ? `${clean(m.periodFrom)} to ${clean(m.periodTo)}` : '', 'Field Visit Dates', m.fieldVisit],
            ].map((r, i) => (
              <tr key={i}><th>{r[0]}</th><td>{clean(r[1])}</td><th>{r[2]}</th><td>{clean(r[3])}</td></tr>
            ))}
          </tbody>
        </table>
        <H3>1.1 Audit Standards and Basis</H3>
        <p>The audit was conducted in accordance with:</p>
        <ul className="r-list">{STANDARDS.map((s) => <li key={s}>{s}</li>)}</ul>
        <H3>1.2 Scope of the Audit</H3>
        {cu.scope ? <GridTable grid={cu.scope} /> : (
<table className="r-table">
          <thead><tr><th style={{ width: '45%' }}>Audit Area / Financial Cycle</th><th style={{ width: '17%' }}>Included in Scope</th><th>Remarks / Limitation</th></tr></thead>
          <tbody>{audit.scope.map((r, i) => <tr key={i}><td>{clean(r.area)}</td><td className="c">{clean(r.included)}</td><td>{clean(r.remarks)}</td></tr>)}</tbody>
        </table>
        )}
      </section>

      {/* Section 2 */}
      <section className={at('s2')} data-sec="s2">
        <H>SECTION 2 — EXECUTIVE SUMMARY</H>
        <H3>2.1 Overall Audit Opinion</H3>
        <table className="r-table">
          <tbody>{OPINIONS.map((o) => <tr key={o.id}><td>{o.label}</td><td className="c" style={{ width: '18%' }}>{audit.opinion === o.id ? '✓' : ''}</td></tr>)}</tbody>
        </table>
        <H3>2.2 Summary of Findings by Risk Rating</H3>
        <table className="r-table">
          <thead><tr><th>RISK RATING</th><th>DEFINITION</th><th className="c">NO. FOUND</th><th className="c">NO. REPEATED</th><th>ACTION REQUIRED WITHIN</th></tr></thead>
          <tbody>
            {RATINGS.map((r, i) => <tr key={r.id}><td className="r-bold">{r.label}</td><td>{r.definition}</td><td className="c">{counts[i].found}</td><td className="c">{counts[i].repeated}</td><td>{r.within}</td></tr>)}
            <tr><td className="r-bold">TOTAL</td><td /><td className="c r-bold">{fv.length}</td><td className="c r-bold">{fv.filter((f) => f.repeated).length}</td><td /></tr>
          </tbody>
        </table>
        <H3>2.3 Key Observations</H3>
        {keyObsForReport(audit).length === 0 ? <p>No key observations recorded.</p> : keyObsForReport(audit).map((k, i) => (
          <div key={k.id} className="r-obs">
            <div className="r-obs-title">{i + 1}. {clean(k.title)}</div>
            <table className="r-obs-table">
              <tbody>
                {([['CONDITION', k.condition ? [k.condition] : []], ['CAUSE', k.causes], ['RISK', k.risks], ['ACTION REQUIRED', k.actions]] as [string, string[]][]).map(([label, items]) => (
                  <tr key={label}><th>{label}</th><td>{items.filter((x) => clean(x)).length > 1
                    ? items.filter((x) => clean(x)).map((x, j) => <div key={j} className="r-obs-item">• {clean(x)}</div>)
                    : clean(items[0]) || <Blank w={200} />}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      {/* Section 3 */}
      <section className={at('s3')} data-sec="s3">
        <H>SECTION 3 — FINANCIAL PERFORMANCE OVERVIEW</H>
        <H3>3.1 Income Analysis</H3>
        {cu.income ? <GridTable grid={cu.income} totals /> : (
<table className="r-table">
          <thead><tr><th>Income Category</th><th className="n" style={{ width: '32%' }}>Actual (UGX)</th></tr></thead>
          <tbody>{audit.income.map((r, i) => <tr key={i}><td>{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
          <tfoot><tr><td className="r-bold">TOTAL INCOME</td><td className="n r-bold">{fmtUGX(tIn)}</td></tr></tfoot>
        </table>
        )}
        <H3>3.2 Expenditure Analysis</H3>
        {cu.expenditure ? <GridTable grid={cu.expenditure} totals /> : (
<table className="r-table">
          <thead><tr><th>Expenditure Category</th><th className="n" style={{ width: '32%' }}>Actual (UGX)</th></tr></thead>
          <tbody>{audit.expenditure.map((r, i) => <tr key={i}><td>{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
          <tfoot>
            <tr><td className="r-bold">TOTAL EXPENDITURE</td><td className="n r-bold">{fmtUGX(tEx)}</td></tr>
            <tr><td className="r-bold">NET SURPLUS / (DEFICIT)</td><td className="n r-bold">{fmtUGX(tIn - tEx)}</td></tr>
          </tfoot>
        </table>
        )}
        {cu.expenditure && <p><b>NET SURPLUS / (DEFICIT): UGX {fmtUGX(tIn - tEx)}</b></p>}
        <H3>3.3 Tithe Remittance Compliance Schedule</H3>
        {cu.tithe ? <GridTable grid={cu.tithe} totals /> : (
<table className="r-table">
          <thead><tr><th>Month</th><th className="n">Tithe Collected (UGX)</th><th className="n">Amount Remitted (UGX)</th><th className="n">Variance (UGX)</th></tr></thead>
          <tbody>{audit.tithe.map((r, i) => (
            <tr key={i}><td>{clean(r.month)}</td><td className="n">{fmtUGX(r.collected)}</td><td className="n">{fmtUGX(r.remitted)}</td>
              <td className="n">{r.collected === null && r.remitted === null ? '' : fmtUGX((r.collected ?? 0) - (r.remitted ?? 0))}</td></tr>
          ))}</tbody>
          <tfoot><tr><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(tCol)}</td><td className="n r-bold">{fmtUGX(tRem)}</td><td className="n r-bold">{fmtUGX(tCol - tRem)}</td></tr></tfoot>
        </table>
        )}
        <p className="r-note">Note: GC Working Policy requires tithe to be remitted to the Conference within 30 days of the end of the month in which it was received.</p>
      </section>

      {/* Section 4 */}
      <section className={at('s4')} data-sec="s4">
        <H>SECTION 4 — INTERNAL CONTROLS ASSESSMENT</H>
        <p className="r-note">Rating key: S = Satisfactory, NI = Needs Improvement, U = Unsatisfactory, NA = Not Applicable.</p>
        {cu.controls ? <GridTable grid={cu.controls} /> : (
<table className="r-table">
          <thead><tr><th>Control Activity</th><th className="c" style={{ width: '16%' }}>Rating</th><th className="c" style={{ width: '16%' }}>Risk Level</th></tr></thead>
          <tbody>
            {CONTROL_GROUPS.filter((g) => audit.controls.some((c) => c.group === g)).flatMap((g) => [
              <tr key={g} className="r-group"><td colSpan={3}>{g}</td></tr>,
              ...audit.controls.filter((c) => c.group === g).map((c, i) => <tr key={g + i}><td>{clean(c.activity)}</td><td className="c">{clean(c.rating)}</td><td className="c">{clean(c.risk)}</td></tr>),
            ])}
            {audit.controls.filter((c) => !CONTROL_GROUPS.includes(c.group)).map((c, i) => <tr key={'o' + i}><td>{clean(c.activity)}</td><td className="c">{clean(c.rating)}</td><td className="c">{clean(c.risk)}</td></tr>)}
          </tbody>
        </table>
        )}
      </section>

      {/* Section 5 */}
      <section className={at('s5')} data-sec="s5">
        <H>SECTION 5 — DETAILED AUDIT FINDINGS</H>
        {fv.length === 0 && <p>No findings recorded.</p>}
        {fv.map((f, i) => (
          <div key={f.id} className={`r-finding ${sectionId === f.id ? 'r-focus' : ''}`}>
            <div className="r-bold">FINDING {i + 1} | Ref: {findingRef(audit, i)}{f.repeated ? ' | REPEATED' : ''}</div>
            <div className="r-ratings">{RATINGS.map((r) => <span key={r.id}><Box on={f.rating === r.id} /> {r.label}</span>)}</div>
            <table className="r-table">
              <tbody>
                <tr><th style={{ width: '26%' }}>Audit Area / Financial Cycle</th><td>{clean(f.area)}</td></tr>
                <tr><th>Finding Title</th><td className="r-bold">{clean(f.title)}</td></tr>
                <tr><th>CONDITION</th><td><Lines text={f.condition} /></td></tr>
                <tr><th>CAUSE</th><td><Lines text={f.cause} /></td></tr>
                <tr><th>RISK</th><td><Lines text={f.risk} /></td></tr>
                <tr><th>ACTION REQUIRED</th><td><Lines text={f.action} />{clean(f.owner) && <> Responsible: {clean(f.owner)}.</>}{clean(f.due) && <> Due: {clean(f.due)}.</>}</td></tr>
                {f.showResponse && <tr><th>AGREED ACTION / MANAGEMENT RESPONSE</th><td>{clean(f.response) || <Blank w={260} />}</td></tr>}
              </tbody>
            </table>
            {f.showEvidence && cu[`ev:${f.id}`] && (<><div className="r-bold r-sub">EVIDENCE SCHEDULE</div><GridTable grid={cu[`ev:${f.id}`]} totals /></>)}
            {f.showEvidence && !cu[`ev:${f.id}`] && f.evidence.length > 0 && (
              <>
                <div className="r-bold r-sub">EVIDENCE SCHEDULE</div>
                <table className="r-table">
                  <thead><tr><th style={{ width: '18%' }}>Date</th><th>Item / Voucher Description</th><th className="n" style={{ width: '24%' }}>Amount (UGX)</th></tr></thead>
                  <tbody>{f.evidence.map((e, j) => <tr key={j}><td>{clean(e.date)}</td><td>{clean(e.description)}</td><td className="n">{fmtUGX(e.amount)}</td></tr>)}</tbody>
                  <tfoot><tr><td /><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(sum(f.evidence.map((e) => e.amount)))}</td></tr></tfoot>
                </table>
              </>
            )}
          </div>
        ))}
        {audit.includeMatrix && fv.length > 0 && (
          <>
            <H3>Management Response Matrix</H3>
            <table className="r-table">
              <thead><tr><th>Audit Observation</th><th>Risk / Implication</th><th>Recommendation</th><th>Agreed Action / Comment</th></tr></thead>
              <tbody>{fv.map((f) => <tr key={f.id}><td>{clean(f.title)}</td><td><Lines text={f.risk} /></td><td><Lines text={f.action} /></td><td>{clean(f.response)}</td></tr>)}</tbody>
            </table>
          </>
        )}
      </section>

      {/* Section 6 */}
      <section className={at('s6')} data-sec="s6">
        <H>SECTION 6 — STATUTORY AND SDA COMPLIANCE CHECKLIST</H>
        {cu.compliance ? <GridTable grid={cu.compliance} /> : (
<table className="r-table">
          <thead><tr><th>Compliance Requirement</th><th className="c" style={{ width: '20%' }}>Compliant (Yes / No / NA)</th></tr></thead>
          <tbody>
            {COMPLIANCE_GROUPS.filter((g) => audit.compliance.some((c) => c.group === g)).flatMap((g) => [
              <tr key={g} className="r-group"><td colSpan={2}>{g}</td></tr>,
              ...audit.compliance.filter((c) => c.group === g).map((c, i) => <tr key={g + i}><td>{clean(c.requirement)}</td><td className="c">{clean(c.status)}</td></tr>),
            ])}
            {audit.compliance.filter((c) => !COMPLIANCE_GROUPS.includes(c.group)).map((c, i) => <tr key={'o' + i}><td>{clean(c.requirement)}</td><td className="c">{clean(c.status)}</td></tr>)}
          </tbody>
        </table>
        )}
      </section>

      {/* Section 7 */}
      <section className={at('s7')} data-sec="s7">
        <H>SECTION 7 — AUDITOR’S FORMAL OPINION AND SIGNATURES</H>
        <H3>7.1 Management Responsibility Statement</H3>
        <p>{MANAGEMENT_RESPONSIBILITY}</p>
        <H3>7.2 Auditor’s Opinion</H3>
        <p><b>Opinion: {opinion ? opinion.label : <Blank w={160} />}</b></p>
        {opinion && <p>{opinion.text}</p>}
        {(audit.opinion && audit.opinion !== 'UNQUALIFIED') || clean(audit.basisForOpinion) ? (
          <p><b>Basis for Opinion.</b> {clean(audit.basisForOpinion) || <Blank w={300} />}</p>
        ) : null}
        <H3>7.3 Signatures</H3>
        <div className="r-sign">
          {[['Prepared By — Auditor', m.preparedBy || m.leadAuditor], ['Reviewed By — Conference Treasurer', m.confTreasurer], ['Acknowledged By — Church Board Chairperson', m.chairperson]].map(([role, name]) => (
            <div key={role}>
              <div className="r-bold">{role}</div>
              <div className="r-sigline" />
              <div>Name: <V v={name} w={130} /></div>
              <div>Signature: <Blank w={110} /></div>
              <div>Date: <Blank w={120} /></div>
            </div>
          ))}
        </div>
        <p className="r-note">The Church Board Chairperson undertakes to table this report at a Church Board meeting within 14 days of receipt and to implement the agreed actions within the stated timelines.</p>
      </section>

      {/* Section 8 */}
      <section className={at('s8')} data-sec="s8">
        <H>SECTION 8 — REPORT DISTRIBUTION AND ACTION TRACKING LOG</H>
        {cu.distribution ? <GridTable grid={cu.distribution} /> : (
<table className="r-table">
          <thead><tr><th>Recipient</th><th>Role / Position</th><th>Date Issued</th><th>Mode</th><th>Signature / Ack.</th></tr></thead>
          <tbody>{audit.distribution.map((d, i) => <tr key={i}><td>{clean(d.recipient)}</td><td>{clean(d.role)}</td><td>{clean(d.date)}</td><td>{clean(d.mode)}</td><td>{clean(d.ack)}</td></tr>)}</tbody>
        </table>
        )}
        <p className="r-center r-italic">“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2</p>
        <p className="r-note r-center">This report and its working papers are retained for seven (7) years in line with ICPAU requirements.</p>
      </section>
    </div>
  );
}
