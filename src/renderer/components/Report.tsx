// The generated report, laid out like the CUC internal audit report (Masanafu): title and addressee,
// optional front sections, then the detailed findings in a 4-column table on landscape pages
// (Observation | Risk/Implication | Recommendation | Agreed Action/Comment), the closing and sign-off,
// then optional back sections. Output rules: black on white only, no square brackets, blank fields
// print as clean lines. Every section can be switched off (Report contents).
import type { ReactNode } from 'react';
import type { Audit, FindingView } from '../model';
import {
  clean, fmtUGX, sum, ratingCounts, keyObsForReport, findingsView, conditionsOf, isOn,
  numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, deadlineText, groupedFindings,
  trustSummary, localFunds, lossItems, periodText, type Grid,
} from '../model';
import { RATINGS, STANDARDS, OPINIONS, CONTROL_GROUPS, COMPLIANCE_GROUPS } from '../data/library';
import { CATEGORIES } from '../data/keyObservations';

const Blank = ({ w = 120 }: { w?: number }) => <span className="r-blank" style={{ width: w }} />;
const V = ({ v, w }: { v?: string; w?: number }) => (clean(v) ? <>{clean(v)}</> : <Blank w={w} />);
const Box = ({ on }: { on: boolean }) => <span className="r-box">{on ? '✓' : ''}</span>;
const Mono = ({ children }: { children: ReactNode }) => <span className="r-mono">{children}</span>;
const H = ({ children }: { children: ReactNode }) => <h2 className="r-h2">{children}</h2>;
const H3 = ({ children }: { children: ReactNode }) => <h3 className="r-h3">{children}</h3>;
const LV = ({ label, v }: { label: string; v?: string }) => <div className="r-lv"><b>{label}:</b> <V v={v} w={110} /></div>;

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

/** Lines of text as separate paragraphs (the 4-column table) or bullets (summary lists). */
function Paras({ text, bullets }: { text: string; bullets?: boolean }) {
  const items = (text ?? '').split('\n').map(clean).filter(Boolean);
  if (!items.length) return null;
  if (bullets && items.length > 1) return <>{items.map((x, i) => <div key={i} className="r-obs-item">• {x}</div>)}</>;
  return <>{items.map((x, i) => <p key={i} className="r-para">{x}</p>)}</>;
}

/** The evidence attached to a finding: pasted table or the date / description / amount schedule. */
function Evidence({ audit, f }: { audit: Audit; f: FindingView }) {
  const g = audit.custom?.[`ev:${f.id}`];
  if (!f.showEvidence) return null;
  if (g) return <GridTable grid={g} totals />;
  if (!f.evidence.length) return null;
  return (
    <table className="r-table r-inner">
      <thead><tr><th style={{ width: '22%' }}>Date</th><th>Item / Voucher Description</th><th className="n" style={{ width: '28%' }}>Amount (UGX)</th></tr></thead>
      <tbody>{f.evidence.map((e, j) => <tr key={j}><td>{clean(e.date)}</td><td>{clean(e.description)}</td><td className="n">{fmtUGX(e.amount)}</td></tr>)}</tbody>
      <tfoot><tr><td /><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(sum(f.evidence.map((e) => e.amount)))}</td></tr></tfoot>
    </table>
  );
}

export function Report({ audit, sectionId }: { audit: Audit; sectionId?: string }) {
  const m = audit.meta;
  const on = (k: Parameters<typeof isOn>[1]) => isOn(audit, k);
  const church = clean(m.churchName).toUpperCase();
  const cu = audit.custom ?? {};
  const letter = audit.letter;
  const tIn = cu.income ? gridMainTotal(cu.income) : sum(audit.income.map((r) => r.amount));
  const tEx = cu.expenditure ? gridMainTotal(cu.expenditure) : sum(audit.expenditure.map((r) => r.amount));
  const tCol = sum(audit.tithe.map((r) => r.collected));
  const tRem = sum(audit.tithe.map((r) => r.remitted));
  const counts = ratingCounts(audit);
  const fv = findingsView(audit);
  const opinion = OPINIONS.find((o) => o.id === audit.opinion);
  const at = (id: string) => (sectionId === id ? 'r-focus' : undefined);
  const groups = groupedFindings(audit, CATEGORIES);
  const trust = trustSummary(audit);
  const clar = audit.clarification;
  const lf = clar ? localFunds(clar) : null;
  const losses = lossItems(audit);
  const period = periodText(m);
  // The addressee opens the first page. When nothing else is portrait, it goes on the first landscape page
  // so the report does not start with an almost empty page.
  const frontOther = (['engagement', 'standards', 'scope', 'opinion', 'ratings', 'keyObs', 'income', 'tithe', 'controls', 'compliance'] as const).some((k) => on(k));
  const address = on('addressee') && letter ? (
    <section className="r-address" data-sec="s1">
      <Paras text={letter.addressee} />
      <p className="r-para">{clean(letter.date || m.reportDate) || <Blank w={100} />}</p>
    </section>
  ) : null;
  const addrFront = frontOther;

  // Rows of the findings table, in Masanafu order: groups, with trust funds and clarification after Policy Compliance.
  const trustRow = on('trust') && (audit.trustFunds ?? []).length > 0;
  const clarRow = on('clarification') && !!clar && (clean(clar.text) || lf?.filled);
  const policyIdx = groups.findIndex((g) => g.category === 'Policy Compliance');
  const insertAt = policyIdx >= 0 ? policyIdx + 1 : groups.findIndex((g) => CATEGORIES.indexOf(g.category as (typeof CATEGORIES)[number]) > CATEGORIES.indexOf('Policy Compliance'));
  const before = insertAt < 0 ? groups : groups.slice(0, insertAt);
  const after = insertAt < 0 ? [] : groups.slice(insertAt);

  const groupRows = (gs: typeof groups) => gs.flatMap((g) => g.items.map(({ f, letter: l }, i) => (
    <tr key={f.id} className={sectionId === f.id ? 'r-focus' : undefined}>
      <td>
        {i === 0 && <div className="r-cat">{g.category.toUpperCase()}</div>}
        <div className="r-fitem">
          {l && <span className="r-letter">{l}</span>}
          <div>
            <p className="r-para"><b>{clean(f.title)}.</b> {(f.condition ?? '').split('\n').map(clean).filter(Boolean)[0] ?? ''}</p>
            <Paras text={(f.condition ?? '').split('\n').slice(1).join('\n')} />
            {clean(f.cause) && <div className="r-cause"><b>Cause:</b> <Paras text={f.cause} /></div>}
            <Evidence audit={audit} f={f} />
            {(f.amount ?? 0) !== 0 && <p className="r-para r-bold">{clean(f.amountLabel) || 'Financial loss'}: <Mono>UGX {fmtUGX(f.amount ?? 0)}</Mono></p>}
            {on('ratingInFindings') && <p className="r-para r-small">Risk rating: <b>{RATINGS.find((r) => r.id === f.rating)?.label}</b> — action within {RATINGS.find((r) => r.id === f.rating)?.within.toLowerCase()}.</p>}
          </div>
        </div>
      </td>
      <td><Paras text={f.risk} /></td>
      <td>
        <Paras text={f.action} />
        {(clean(f.owner) || clean(f.due)) && <p className="r-para r-small">Responsible: {clean(f.owner) || <Blank w={90} />}. Deadline: {deadlineText(f.due) || <Blank w={60} />}.</p>}
      </td>
      <td>{f.showResponse ? clean(f.response) : ''}</td>
    </tr>
  )));

  return (
    <div className="report">
      {/* ---------- Title (on screen; in print it repeats at the top of every page) and addressee ---------- */}
      {on('title') && (
        <section className={`r-titleblock ${at('header') ?? ''}`} data-sec="s1">
          <div>{church || <Blank w={200} />}</div>
          <div>AUDIT REPORT</div>
          <div>FOR THE PERIOD {period || <Blank w={160} />}</div>
        </section>
      )}
      {addrFront && address}

      {/* ---------- Optional front sections (portrait) ---------- */}
      {on('engagement') && (
        <section className={at('s1')} data-sec="s1">
          <H>AUDIT ENGAGEMENT DETAILS</H>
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
                  <LV label="Audit Period" v={period} />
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
        </section>
      )}
      {on('standards') && (
        <section data-sec="s1">
          <H3>Audit Standards and Basis</H3>
          <p>The audit was conducted in accordance with:</p>
          <ul className="r-list">{STANDARDS.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      )}
      {on('scope') && (
        <section data-sec="s1">
          <H3>Scope of the Audit</H3>
          {cu.scope ? <GridTable grid={cu.scope} /> : (
            <table className="r-table">
              <thead><tr><th style={{ width: '45%' }}>AUDIT AREA / FINANCIAL CYCLE</th><th className="c" style={{ width: '17%' }}>INCLUDED IN SCOPE</th><th>REMARKS / LIMITATION</th></tr></thead>
              <tbody>{audit.scope.map((r, i) => <tr key={i}><td>{clean(r.area)}</td><td className="c">{clean(r.included)}</td><td>{clean(r.remarks)}</td></tr>)}</tbody>
            </table>
          )}
        </section>
      )}
      {(on('opinion') || on('ratings') || on('keyObs')) && (
        <section className={at('s6')} data-sec="s6">
          <H>EXECUTIVE SUMMARY</H>
          {on('opinion') && (<><H3>Overall Audit Opinion</H3><div className="r-ratings">{OPINIONS.map((o) => <span key={o.id}><Box on={audit.opinion === o.id} /> {o.label}</span>)}</div></>)}
          {on('ratings') && (
            <>
              <H3>Summary of Findings by Risk Rating</H3>
              <table className="r-table">
                <thead><tr><th>RISK RATING</th><th>DEFINITION</th><th className="c">NO. FOUND</th><th className="c">NO. REPEATED</th><th>ACTION REQUIRED WITHIN</th></tr></thead>
                <tbody>{RATINGS.map((r, i) => <tr key={r.id}><td className="r-bold">{r.label}</td><td>{r.definition}</td><td className="c r-mono">{counts[i].found}</td><td className="c r-mono">{counts[i].repeated}</td><td>{r.within}</td></tr>)}</tbody>
                <tfoot><tr><td className="r-bold">TOTAL</td><td /><td className="c r-bold r-mono">{fv.length}</td><td className="c r-bold r-mono">{fv.filter((f) => f.repeated).length}</td><td /></tr></tfoot>
              </table>
            </>
          )}
          {on('keyObs') && (
            <>
              <H3>Key Observations</H3>
              {keyObsForReport(audit).length === 0 ? <p>No key observations recorded.</p> : keyObsForReport(audit).map((k, i) => (
                <div key={k.id} className="r-obs">
                  <div className="r-obs-title">{i + 1}. {clean(k.title)}</div>
                  <table className="r-obs-table">
                    <tbody>
                      {([['CONDITION', conditionsOf(k)], ['CAUSE', k.causes], ['RISK', k.risks], ['ACTION REQUIRED', k.actions]] as [string, string[]][]).filter(([, items]) => items.some((x) => clean(x))).map(([label, items]) => (
                        <tr key={label}><th>{label}</th><td>{items.filter((x) => clean(x)).length > 1
                          ? items.filter((x) => clean(x)).map((x, j) => <div key={j} className="r-obs-item">• {clean(x)}</div>)
                          : clean(items[0])}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {(on('income') || on('tithe')) && (
        <section className={at('s7')} data-sec="s7">
          <H>FINANCIAL PERFORMANCE OVERVIEW</H>
          {on('income') && (
            <div className="r-cols">
              <div>
                <H3>Income Analysis</H3>
                {cu.income ? <GridTable grid={cu.income} totals /> : (
                  <table className="r-table">
                    <thead><tr><th>INCOME CATEGORY</th><th className="n">ACTUAL (UGX)</th></tr></thead>
                    <tbody>{audit.income.map((r, i) => <tr key={i}><td className="r-upper">{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
                    <tfoot><tr><td className="r-bold">TOTAL INCOME</td><td className="n r-bold">{fmtUGX(tIn)}</td></tr></tfoot>
                  </table>
                )}
              </div>
              <div>
                <H3>Expenditure Analysis</H3>
                {cu.expenditure ? <GridTable grid={cu.expenditure} totals /> : (
                  <table className="r-table">
                    <thead><tr><th>EXPENDITURE CATEGORY</th><th className="n">ACTUAL (UGX)</th></tr></thead>
                    <tbody>{audit.expenditure.map((r, i) => <tr key={i}><td className="r-upper">{clean(r.category)}</td><td className="n">{fmtUGX(r.amount)}</td></tr>)}</tbody>
                    <tfoot><tr><td className="r-bold">TOTAL EXPENDITURE</td><td className="n r-bold">{fmtUGX(tEx)}</td></tr></tfoot>
                  </table>
                )}
                <p className="r-bold">NET SURPLUS / (DEFICIT): <Mono>UGX {fmtUGX(tIn - tEx)}</Mono></p>
              </div>
            </div>
          )}
          {on('tithe') && (
            <>
              <H3>Tithe Remittance Compliance Schedule</H3>
              {cu.tithe ? <GridTable grid={cu.tithe} totals /> : (
                <table className="r-table r-half">
                  <thead><tr><th>MONTH</th><th className="n">COLLECTED (UGX)</th><th className="n">REMITTED (UGX)</th></tr></thead>
                  <tbody>{audit.tithe.map((r, i) => <tr key={i}><td>{clean(r.month)}</td><td className="n">{fmtUGX(r.collected)}</td><td className="n">{fmtUGX(r.remitted)}</td></tr>)}</tbody>
                  <tfoot><tr><td className="r-bold">TOTAL</td><td className="n r-bold">{fmtUGX(tCol)}</td><td className="n r-bold">{fmtUGX(tRem)}</td></tr></tfoot>
                </table>
              )}
              <p className="r-note">Per SDA Working Policy: tithe must be remitted to the Conference within 30 days of collection.</p>
            </>
          )}
        </section>
      )}
      {on('controls') && (
        <section className={at('s8')} data-sec="s8">
          <H>INTERNAL CONTROLS ASSESSMENT</H>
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
      )}
      {on('compliance') && (
        <section className={at('s8')} data-sec="s8">
          <H>STATUTORY &amp; SDA COMPLIANCE CHECKLIST</H>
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
      )}

      {/* ---------- Detailed findings, closing and sign-off (landscape pages) ---------- */}
      {(on('findings') || trustRow || clarRow || on('lossSummary') || on('closing') || on('signoff')) && (
        <div className={`r-land ${frontOther ? '' : 'r-land-first'}`}>
          {!addrFront && address}
          {(on('findings') || trustRow || clarRow) && (
            <section className={at('s2')} data-sec="s2">
              <div className="r-land-title">DETAILED AUDIT FINDINGS</div>
              {letter && clean(letter.intro) && <p className="r-para">{clean(letter.intro)}</p>}
              <table className="r-table r-matrix">
                <thead><tr><th style={{ width: '42%' }}>Audit Observation</th><th style={{ width: '21%' }}>Risk/Implication</th><th style={{ width: '23%' }}>Recommendation</th><th style={{ width: '14%' }}>Agreed Action/Comment</th></tr></thead>
                <tbody>
                  {on('findings') && groupRows(before)}
                  {trustRow && (
                    <tr className={at('s4')} data-sec="s4">
                      <td>
                        <div className="r-cat">POLICY COMPLIANCE</div>
                        <div className="r-cat">TRUST FUNDS COLLECTIONS AND REMITTANCE</div>
                        <Paras text={audit.trustText?.intro ?? ''} />
                        {trust.byYear.map((y) => (
                          <div key={y.year || 'all'}>
                            {y.year && <p className="r-para r-bold">For the year {clean(y.year)}:</p>}
                            <table className="r-table r-inner">
                              <thead><tr><th>FUND</th><th className="n">COLLECTIONS</th><th className="n">REMITTANCES</th><th className="n">OUTSTANDING</th></tr></thead>
                              <tbody>{y.rows.map((r, i) => <tr key={i}><td>{clean(r.fund)}</td><td className="n">{fmtUGX(r.collections)}</td><td className="n">{fmtUGX(r.remittances)}</td><td className="n">{fmtUGX(r.outstanding)}</td></tr>)}</tbody>
                              <tfoot><tr><td>TOTALS</td><td className="n">{fmtUGX(y.collections)}</td><td className="n">{fmtUGX(y.remittances)}</td><td className="n">{fmtUGX(y.outstanding)}</td></tr></tfoot>
                            </table>
                          </div>
                        ))}
                        {trust.byYear.length > 1 && (
                          <>
                            <p className="r-para r-bold">SUMMARY OF TRUST FUNDS NOT REMITTED</p>
                            <table className="r-table r-inner">
                              <thead><tr><th>PERIOD</th><th className="n">COLLECTIONS</th><th className="n">REMITTANCES</th><th className="n">OUTSTANDING</th></tr></thead>
                              <tbody>{trust.byYear.map((y) => <tr key={y.year}><td>Trust Funds {clean(y.year)}</td><td className="n">{fmtUGX(y.collections)}</td><td className="n">{fmtUGX(y.remittances)}</td><td className="n">{fmtUGX(y.outstanding)}</td></tr>)}</tbody>
                              <tfoot><tr><td>Total Trust Funds</td><td className="n">{fmtUGX(trust.collections)}</td><td className="n">{fmtUGX(trust.remittances)}</td><td className="n">{fmtUGX(trust.outstanding)}</td></tr></tfoot>
                            </table>
                          </>
                        )}
                      </td>
                      <td><Paras text={audit.trustText?.risks ?? ''} />{trust.outstanding > 0 && <p className="r-para">Under-remittance of trust funds amounting to <Mono>UGX {fmtUGX(trust.outstanding)}</Mono>.</p>}</td>
                      <td><Paras text={audit.trustText?.recommendations ?? ''} /></td>
                      <td />
                    </tr>
                  )}
                  {clarRow && clar && lf && (
                    <tr className={at('s5c')} data-sec="s5c">
                      <td>
                        <div className="r-cat">CLARIFICATION OF FINANCIAL IRREGULARITIES OBSERVED</div>
                        <Paras text={clar.text} />
                        {clean(clar.response) && <p className="r-para"><b>Response received:</b> {clean(clar.response)}</p>}
                        {lf.filled && (
                          <>
                            {lf.balance !== 0 && <p className="r-para">Local church funds of UGX <Mono>{fmtUGX(lf.balance)}</Mono> were not accounted for during the period.</p>}
                            <table className="r-table r-inner r-narrow">
                              <thead><tr><th colSpan={2}>ANALYSIS OF LOCAL CHURCH FUNDS RECEIVED</th></tr></thead>
                              <tbody>
                                <tr><td>TOTAL CASH COLLECTIONS</td><td className="n">{fmtUGX(clar.totalCollections)}</td></tr>
                                <tr><td>TRUST FUNDS REMITTED</td><td className="n">{clar.trustRemitted ? `- ${fmtUGX(clar.trustRemitted)}` : ''}</td></tr>
                                <tr><td className="r-bold">CASH BALANCE AT LOCAL CHURCH</td><td className="n r-bold">{fmtUGX(lf.cashBalance)}</td></tr>
                                <tr><td>FUNDS NOT DECLARED</td><td className="n">{clar.notDeclared ? `- ${fmtUGX(clar.notDeclared)}` : ''}</td></tr>
                                <tr><td>FUNDS NOT BANKED</td><td className="n">{clar.notBanked ? `- ${fmtUGX(clar.notBanked)}` : ''}</td></tr>
                              </tbody>
                              <tfoot><tr><td>BALANCE</td><td className="n">{fmtUGX(lf.balance)}</td></tr></tfoot>
                            </table>
                          </>
                        )}
                        <Paras text={clar.note} />
                      </td>
                      <td><Paras text={clar.risks} /></td>
                      <td><Paras text={clar.recommendations} /></td>
                      <td />
                    </tr>
                  )}
                  {on('findings') && groupRows(after)}
                </tbody>
              </table>
              {on('findings') && fv.length === 0 && !trustRow && !clarRow && <p>No findings recorded.</p>}
            </section>
          )}

          {on('lossSummary') && losses.length > 0 && (
            <section>
              <H3>Summary of Financial Loss and Exposure</H3>
              <table className="r-table r-half">
                <thead><tr><th>MATTER</th><th>NATURE</th><th className="n">AMOUNT (UGX)</th></tr></thead>
                <tbody>{losses.map((x, i) => <tr key={i}><td>{clean(x.label)}</td><td>{clean(x.kind)}</td><td className="n">{fmtUGX(x.amount)}</td></tr>)}</tbody>
                <tfoot><tr><td>TOTAL</td><td /><td className="n">{fmtUGX(losses.reduce((a, x) => a + x.amount, 0))}</td></tr></tfoot>
              </table>
            </section>
          )}

          {on('closing') && letter && (
            <section className="r-closing">
              <Paras text={letter.closing} />
              <Paras text={letter.appreciation} />
            </section>
          )}
          {on('signoff') && letter && (
            <section className={`r-signoff ${at('s9') ?? ''}`} data-sec="s9">
              <p className="r-para">Signed:</p>
              <div className="r-sigspace" />
              <p className="r-para r-bold">{clean(letter.signedBy || m.preparedBy || m.leadAuditor) || <Blank w={180} />}</p>
              <p className="r-para">{clean(letter.team)}</p>
              <div className="r-cc">{(letter.cc ?? '').split('\n').map(clean).filter(Boolean).map((c, i) => <div key={i}>cc. {c}</div>)}</div>
            </section>
          )}
        </div>
      )}

      {/* ---------- Optional back sections (portrait) ---------- */}
      {on('signatures') && (
        <section className={`r-back ${at('s10') ?? ''}`} data-sec="s10">
          <H>AUDITOR’S FORMAL OPINION &amp; SIGNATURES</H>
          <p>
            The financial statements and records of <b>{church || <Blank w={140} />}</b> are the responsibility of the Church Treasurer and the Church Board.
            Based on the audit procedures performed, we issue {opinion ? <>{/^[AEIOU]/.test(opinion.id) ? 'an' : 'a'} <b>{opinion.id}</b> audit opinion</> : <>a <Blank w={90} /> audit opinion</>}.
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
      )}
      {on('distribution') && (
        <section className={`r-back ${at('s10') ?? ''}`} data-sec="s10">
          <H>REPORT DISTRIBUTION &amp; ACTION TRACKING LOG</H>
          {cu.distribution ? <GridTable grid={cu.distribution} /> : (
            <table className="r-table">
              <thead><tr><th>RECIPIENT</th><th>ROLE / POSITION</th><th>DATE ISSUED</th><th>MODE</th><th>SIGNATURE / ACK.</th></tr></thead>
              <tbody>{audit.distribution.map((d, i) => <tr key={i}><td>{clean(d.recipient)}</td><td>{clean(d.role)}</td><td>{clean(d.date)}</td><td>{clean(d.mode)}</td><td>{clean(d.ack)}</td></tr>)}</tbody>
            </table>
          )}
        </section>
      )}
      {on('verse') && (
        <footer className="r-footer r-back">
          <div className="r-italic">“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2</div>
          <div className="r-bold-sm">CONFIDENTIAL — Working papers retained for a minimum of 7 years per ICPAU requirements</div>
        </footer>
      )}
    </div>
  );
}

/** Print page setup: title repeated at the top of every page, audit-service footer and page numbers,
 *  landscape pages for the findings. Built from the audit so the header carries this church and period. */
export function printPageCss(audit: Audit, footerText: string): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[[\]]/g, '');
  const church = clean(audit.meta.churchName).toUpperCase();
  const period = periodText(audit.meta);
  const year = (clean(audit.meta.periodTo).match(/(\d{4})/) || [])[1] ?? String(new Date().getFullYear());
  const head = isOn(audit, 'title') ? `"${esc(church)}\\A AUDIT REPORT\\A FOR THE PERIOD ${esc(period)}"` : '""';
  const boxes = `
    @top-center { content: ${head}; white-space: pre; font: 700 9.5pt "Segoe UI", Arial, sans-serif; text-decoration: underline; color: #000; vertical-align: bottom; padding-bottom: 4mm; }
    @bottom-left { content: "${esc(footerText)} ${year}"; font: italic 7.5pt "Segoe UI", Arial, sans-serif; color: #000; border-top: .75pt solid #000; vertical-align: top; padding-top: 2mm; }
    @bottom-right { content: "Page " counter(page); font: italic 7.5pt "Segoe UI", Arial, sans-serif; color: #000; border-top: .75pt solid #000; vertical-align: top; padding-top: 2mm; }`;
  return `@page { size: A4; margin: 32mm 17mm 20mm 17mm; background: #fff; ${boxes} }
@page findings { size: A4 landscape; margin: 32mm 15mm 18mm 15mm; ${boxes} }`;
}
