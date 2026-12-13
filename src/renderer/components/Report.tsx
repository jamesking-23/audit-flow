// The generated report, laid out like the CUC sample report. Output rules: black on white only,
// no square brackets, blank fields print as clean lines. Used for the live preview, printing and PDF.
import type { ReactNode } from 'react';
import type { Audit } from '../model';
import {
  clean, fmtUGX, sum, ratingCounts, findingRef, keyObsForReport, findingsView,
  numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, deadlineText, type Grid,
} from '../model';
import { RATINGS, STANDARDS, OPINIONS, CONTROL_GROUPS, COMPLIANCE_GROUPS } from '../data/library';

const Blank = ({ w = 120 }: { w?: number }) => <span className="r-blank" style={{ width: w }} />;
const V = ({ v, w }: { v?: string; w?: number }) => (clean(v) ? <>{clean(v)}</> : <Blank w={w} />);
const Box = ({ on }: { on: boolean }) => <span className="r-box">{on ? '✓' : ''}</span>;
const Mono = ({ children }: { children: ReactNode }) => <span className="r-mono">{children}</span>;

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

const H = ({ children }: { children: ReactNode }) => <h2 className="r-h2">{children}</h2>;
const H3 = ({ children }: { children: ReactNode }) => <h3 className="r-h3">{children}</h3>;
const LV = ({ label, v }: { label: string; v?: string }) => <div className="r-lv"><b>{label}:</b> <V v={v} w={110} /></div>;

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
  const refs = fv.map((_, i) => findingRef(audit, i));

  const incomeTable = cu.income ? <GridTable grid={cu.income} totals /> : (
    <table className="r-table">
      <thead><tr><th>INCOME CATEGORY</th><th className="n">ACTUAL (UGX)</th></tr></thead>
      <tbody>{audit.income.map((r, i) => <tr key={i}><td className="r-upper">{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
      <tfoot><tr><td className="r-bold">TOTAL INCOME</td><td className="n r-bold">{fmtUGX(tIn)}</td></tr></tfoot>
    </table>
  );
  const titheTable = cu.tithe ? <GridTable grid={cu.tithe} totals /> : (
    <table className="r-table">
      <thead><tr><th>MONTH</th><th className="n">COLLECTED (UGX)</th><th className="n">REMITTED (UGX)</th></tr></thead>
      <tbody>{audit.tithe.map((r, i) => <tr key={i}><td>{clean(r.month)}</td><td className="n">{fmtUGX(r.collected)}</td><td className="n">{fmtUGX(r.remitted)}</td></tr>)}</tbody>
      <tfoot><tr><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(tCol)}</td><td className="n r-bold">{fmtUGX(tRem)}</td></tr></tfoot>
    </table>
  );

  return (
    <div className="report">
      {/* ---------- Header block ---------- */}
      <section className={at('header')} data-sec="header">
        <div className="r-org">CENTRAL UGANDA CONFERENCE &nbsp;|&nbsp; SEVENTH-DAY ADVENTIST CHURCH</div>
        <div className="r-title">INTERNAL AUDIT REPORT</div>
        <div className="r-church">{church || <Blank w={220} />}</div>
        <div className="r-period">
          <Mono>Audit Period: <V v={m.periodFrom} w={80} /> to <V v={m.periodTo} w={80} /> &nbsp;|&nbsp; Report Reference No.: <V v={m.refNo} w={110} /></Mono>
        </div>
        <div className="r-rule" />
        <table className="r-table r-meta">
          <tbody>
            <tr><th>Prepared by:</th><td><V v={[clean(m.auditorDesignation), clean(m.preparedBy || m.leadAuditor)].filter(Boolean).join(' — ')} w={220} /></td></tr>
            <tr><th>Addressee:</th><td>Central Uganda Conference Management Committee</td></tr>
            <tr><th>Copy to:</th><td>Conference Treasurer &nbsp;|&nbsp; Church Board Chairperson</td></tr>
            <tr><th>Report Date:</th><td><V v={m.reportDate} /></td></tr>
            <tr><th>Classification:</th><td className="r-bold">CONFIDENTIAL — FOR INTERNAL USE ONLY</td></tr>
          </tbody>
        </table>
      </section>

      {/* ---------- Section 1 ---------- */}
      <section className={at('s1')} data-sec="s1">
        <H>SECTION 1 — AUDIT ENGAGEMENT DETAILS</H>
        <table className="r-table r-two">
          <thead><tr><th>AUDIT ENTITY INFORMATION</th><th>AUDIT TEAM INFORMATION</th></tr></thead>
          <tbody>
            <tr>
              <td>
                <LV label="Church / Entity Name" v={church} />
                <LV label="Physical Address" v={m.address} />
                <LV label="District / Region" v={m.district} />
                <LV label="Registration No." v={m.regNo} />
                <LV label="NGO Bureau No." v={m.ngoNo} />
                <LV label="Church Treasurer" v={m.treasurer} />
                <LV label="Church Board Chairperson" v={m.chairperson} />
                <LV label="Audit Period" v={m.periodFrom || m.periodTo ? `${clean(m.periodFrom)} to ${clean(m.periodTo)}` : ''} />
                <LV label="Field Visit Date(s)" v={m.fieldVisit} />
              </td>
              <td>
                <LV label="Lead Auditor Name" v={m.leadAuditor} />
                <LV label="ICPAU Membership No." v={m.icpauNo} />
                <LV label="Supporting Auditors" v={m.supportingAuditors} />
                <LV label="Audit Supervisor" v={m.supervisor} />
                <LV label="Conference Treasurer" v={m.confTreasurer} />
                <div className="r-lv"><b>Report Reference No.:</b> {clean(m.refNo) ? <Mono>{clean(m.refNo)}</Mono> : <Blank w={110} />}</div>
                <LV label="Date Report Issued" v={m.reportDate} />
              </td>
            </tr>
          </tbody>
        </table>
        <H3>1.1 Audit Standards and Basis</H3>
        <p>The audit was conducted in accordance with:</p>
        <ul className="r-list">{STANDARDS.map((s) => <li key={s}>{s}</li>)}</ul>
        <H3>1.2 Scope of the Audit</H3>
        {cu.scope ? <GridTable grid={cu.scope} /> : (
          <table className="r-table">
            <thead><tr><th style={{ width: '45%' }}>AUDIT AREA / FINANCIAL CYCLE</th><th className="c" style={{ width: '17%' }}>INCLUDED IN SCOPE</th><th>REMARKS / LIMITATION</th></tr></thead>
            <tbody>{audit.scope.map((r, i) => <tr key={i}><td>{clean(r.area)}</td><td className="c">{clean(r.included)}</td><td>{clean(r.remarks)}</td></tr>)}</tbody>
          </table>
        )}
      </section>

      {/* ---------- Section 2 ---------- */}
      <section className={at('s2')} data-sec="s2">
        <H>SECTION 2 — EXECUTIVE SUMMARY</H>
        <H3>2.1 Overall Audit Opinion</H3>
        <div className="r-ratings">{OPINIONS.map((o) => <span key={o.id}><Box on={audit.opinion === o.id} /> {o.label}</span>)}</div>
        <H3>2.2 Summary of Findings by Risk Rating</H3>
        <table className="r-table">
          <thead><tr><th>RISK RATING</th><th>DEFINITION</th><th className="c">NO. FOUND</th><th className="c">NO. REPEATED</th><th>ACTION REQUIRED WITHIN</th></tr></thead>
          <tbody>
            {RATINGS.map((r, i) => <tr key={r.id}><td className="r-bold">{r.label}</td><td>{r.definition}</td><td className="c r-mono">{counts[i].found}</td><td className="c r-mono">{counts[i].repeated}</td><td>{r.within}</td></tr>)}
          </tbody>
          <tfoot><tr><td className="r-bold">TOTAL</td><td /><td className="c r-bold r-mono">{fv.length}</td><td className="c r-bold r-mono">{fv.filter((f) => f.repeated).length}</td><td /></tr></tfoot>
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

      {/* ---------- Section 3 ---------- */}
      <section className={at('s3')} data-sec="s3">
        <div className="r-keep">
        <H>SECTION 3 — FINANCIAL PERFORMANCE OVERVIEW</H>
        <div className="r-cols">
          <div><H3>3.1 Income Analysis</H3>{incomeTable}</div>
          <div>
            <H3>3.3 Tithe Remittance Compliance Schedule</H3>{titheTable}
            <p className="r-note">Per SDA Working Policy: tithe must be remitted to the Conference within 30 days of collection.</p>
          </div>
        </div>
        </div>
        <H3>3.2 Expenditure Analysis</H3>
        {cu.expenditure ? <><GridTable grid={cu.expenditure} totals /><p className="r-bold">NET SURPLUS / (DEFICIT): <Mono>UGX {fmtUGX(tIn - tEx)}</Mono></p></> : (
          <table className="r-table r-half">
            <thead><tr><th>EXPENDITURE CATEGORY</th><th className="n">ACTUAL (UGX)</th></tr></thead>
            <tbody>{audit.expenditure.map((r, i) => <tr key={i}><td className="r-upper">{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
            <tfoot>
              <tr><td className="r-bold">TOTAL EXPENDITURE</td><td className="n r-bold">{fmtUGX(tEx)}</td></tr>
              <tr><td className="r-bold">NET SURPLUS / (DEFICIT)</td><td className="n r-bold">{fmtUGX(tIn - tEx)}</td></tr>
            </tfoot>
          </table>
        )}
      </section>

      {/* ---------- Section 4 ---------- */}
      <section className={at('s4')} data-sec="s4">
        <H>SECTION 4 — INTERNAL CONTROLS ASSESSMENT</H>
        {cu.controls ? <GridTable grid={cu.controls} /> : (
          <table className="r-table">
            <thead><tr><th>CONTROL ACTIVITY</th><th className="c" style={{ width: '14%' }}>RATING</th><th className="c" style={{ width: '16%' }}>RISK LEVEL</th></tr></thead>
            <tbody>
              {[...CONTROL_GROUPS, ...new Set(audit.controls.map((c) => c.group).filter((g) => !CONTROL_GROUPS.includes(g)))].filter((g) => audit.controls.some((c) => c.group === g)).flatMap((g) => [
                <tr key={g} className="r-group"><td colSpan={3}>{g.toUpperCase()}</td></tr>,
                ...audit.controls.filter((c) => c.group === g).map((c, i) => <tr key={g + i}><td>{clean(c.activity)}</td><td className="c">{clean(c.rating)}</td><td className="c">{clean(c.risk)}</td></tr>),
              ])}
            </tbody>
          </table>
        )}
        <p className="r-note">Rating key: S = Satisfactory, NI = Needs Improvement, U = Unsatisfactory, NA = Not Applicable.</p>
      </section>

      {/* ---------- Section 5 ---------- */}
      <section className={at('s5')} data-sec="s5">
        <H>SECTION 5 — DETAILED AUDIT FINDINGS</H>
        {fv.length === 0 && <p>No findings recorded.</p>}
        {fv.map((f, i) => (
          <table key={f.id} className={`r-table r-finding ${sectionId === f.id ? 'r-focus' : ''}`}>
            <thead>
              <tr><th colSpan={2} className="r-fhead">
                FINDING {i + 1} &nbsp;|&nbsp; Ref: <Mono>{findingRef(audit, i)}</Mono>{f.repeated ? <> &nbsp;|&nbsp; REPEATED</> : null} &nbsp;&nbsp; Rating:{' '}
                {RATINGS.map((r) => <span key={r.id} className="r-rate"><Box on={f.rating === r.id} />{r.id === 'MINOR' ? 'MINOR' : r.label}</span>)}
              </th></tr>
            </thead>
            <tbody>
              <tr><th className="r-lab">Audit Area / Financial Cycle</th><td>{clean(f.area) || <Blank w={200} />}</td></tr>
              <tr><th className="r-lab">Finding Title</th><td className="r-bold">{clean(f.title)}</td></tr>
              <tr><th className="r-lab">CONDITION</th><td><Lines text={f.condition} /></td></tr>
              <tr><th className="r-lab">CAUSE</th><td><Lines text={f.cause} /></td></tr>
              <tr><th className="r-lab">RISK</th><td><Lines text={f.risk} /></td></tr>
              <tr><th className="r-lab">ACTION REQUIRED</th><td><Lines text={f.action} />{(clean(f.owner) || clean(f.due)) && <div>Responsible: {clean(f.owner) || <Blank w={100} />}. Deadline: {deadlineText(f.due) || <Blank w={60} />}.</div>}</td></tr>
              {f.showEvidence && (cu[`ev:${f.id}`] || f.evidence.length > 0) && (
                <tr><th className="r-lab">EVIDENCE SCHEDULE</th><td>
                  {cu[`ev:${f.id}`] ? <GridTable grid={cu[`ev:${f.id}`]} totals /> : (
                    <table className="r-table r-inner">
                      <thead><tr><th style={{ width: '20%' }}>DATE</th><th>ITEM / VOUCHER DESCRIPTION</th><th className="n" style={{ width: '26%' }}>AMOUNT (UGX)</th></tr></thead>
                      <tbody>{f.evidence.map((e, j) => <tr key={j}><td>{clean(e.date)}</td><td>{clean(e.description)}</td><td className="n">{fmtUGX(e.amount)}</td></tr>)}</tbody>
                      <tfoot><tr><td /><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(sum(f.evidence.map((e) => e.amount)))}</td></tr></tfoot>
                    </table>
                  )}
                </td></tr>
              )}
              {f.showResponse && <tr><th className="r-lab">AGREED ACTION / MANAGEMENT RESPONSE</th><td>{clean(f.response) || <Blank w={260} />}</td></tr>}
            </tbody>
          </table>
        ))}
        {audit.includeMatrix && fv.length > 0 && (
          <>
            <H3>Management Response Matrix</H3>
            <table className="r-table">
              <thead><tr><th>AUDIT OBSERVATION</th><th>RISK / IMPLICATION</th><th>RECOMMENDATION</th><th>AGREED ACTION / COMMENT</th></tr></thead>
              <tbody>{fv.map((f) => <tr key={f.id}><td>{clean(f.title)}</td><td><Lines text={f.risk} /></td><td><Lines text={f.action} /></td><td>{clean(f.response)}</td></tr>)}</tbody>
            </table>
          </>
        )}
      </section>

      {/* ---------- Section 6 ---------- */}
      <section className={at('s6')} data-sec="s6">
        <H>SECTION 6 — STATUTORY &amp; SDA COMPLIANCE CHECKLIST</H>
        {cu.compliance ? <GridTable grid={cu.compliance} /> : (
          <table className="r-table">
            <thead><tr><th>COMPLIANCE REQUIREMENT</th><th className="c" style={{ width: '22%' }}>COMPLIANT (YES / NO / NA)</th></tr></thead>
            <tbody>
              {[...COMPLIANCE_GROUPS, ...new Set(audit.compliance.map((c) => c.group).filter((g) => !COMPLIANCE_GROUPS.includes(g)))].filter((g) => audit.compliance.some((c) => c.group === g)).flatMap((g) => [
                <tr key={g} className="r-group"><td colSpan={2}>{g.toUpperCase()}</td></tr>,
                ...audit.compliance.filter((c) => c.group === g).map((c, i) => <tr key={g + i}><td>{clean(c.requirement)}</td><td className="c">{clean(c.status)}</td></tr>),
              ])}
            </tbody>
          </table>
        )}
      </section>

      {/* ---------- Section 7 ---------- */}
      <section className={at('s7')} data-sec="s7">
        <H>SECTION 7 — AUDITOR’S FORMAL OPINION &amp; SIGNATURES</H>
        <p>
          The financial statements and records of <b>{church || <Blank w={140} />}</b> are the responsibility of the Church Treasurer and the Church Board.
          Based on the audit procedures performed, we issue {opinion ? <>{/^[AEIOU]/.test(opinion.id) ? 'an' : 'a'} <b>{opinion.id}</b> audit opinion</> : <>a <Blank w={90} /> audit opinion</>}
          {refs.length > 0 && audit.opinion !== 'UNQUALIFIED' ? <> with reference to findings: <Mono>{refs.join(', ')}</Mono></> : null}.
        </p>
        {opinion && audit.opinion !== 'UNQUALIFIED' && clean(audit.basisForOpinion) ? <p><b>Basis for opinion.</b> {clean(audit.basisForOpinion)}</p> : null}
        <table className="r-table r-sign">
          <tbody>
            <tr>
              <td>
                <div className="r-signhead">PREPARED BY — AUDITOR</div>
                <div className="r-lv"><b>Name:</b> <V v={(m.preparedBy || m.leadAuditor).toUpperCase()} w={150} /></div>
                <div className="r-lv"><b>Designation:</b> <V v={m.auditorDesignation} w={140} /></div>
                <div className="r-lv"><b>Signature &amp; Date:</b> <Blank w={130} /></div>
              </td>
              <td>
                <div className="r-signhead">REVIEWED BY — CONFERENCE TREASURER</div>
                <div className="r-lv"><b>Name:</b> <V v={m.confTreasurer.toUpperCase()} w={150} /></div>
                <div className="r-lv"><b>Designation:</b> Conference Treasurer</div>
                <div className="r-lv"><b>Signature &amp; Date:</b> <Blank w={130} /></div>
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <div className="r-signhead">ACKNOWLEDGED BY — CHURCH BOARD CHAIRPERSON: <span className="r-normal">{clean(m.chairperson).toUpperCase() || <Blank w={150} />}</span></div>
                <div className="r-lv"><b>Signature &amp; Date:</b> <Blank w={230} /></div>
                <div className="r-note">Receiving this report does not imply acceptance of all findings. The Church Board Chairperson acknowledges receipt and undertakes to table this report at the next Board meeting within 14 days.</div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* ---------- Section 8 ---------- */}
      <section className={at('s8')} data-sec="s8">
        <H>SECTION 8 — REPORT DISTRIBUTION &amp; ACTION TRACKING LOG</H>
        {cu.distribution ? <GridTable grid={cu.distribution} /> : (
          <table className="r-table">
            <thead><tr><th>RECIPIENT</th><th>ROLE / POSITION</th><th>DATE ISSUED</th><th>MODE</th><th>SIGNATURE / ACK.</th></tr></thead>
            <tbody>{audit.distribution.map((d, i) => <tr key={i}><td>{clean(d.recipient)}</td><td>{clean(d.role)}</td><td>{clean(d.date)}</td><td>{clean(d.mode)}</td><td>{clean(d.ack)}</td></tr>)}</tbody>
          </table>
        )}
      </section>

      <footer className="r-footer">
        <div className="r-italic">“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2</div>
        <div className="r-bold-sm">CONFIDENTIAL — Working papers retained for a minimum of 7 years per ICPAU requirements</div>
      </footer>
    </div>
  );
}
