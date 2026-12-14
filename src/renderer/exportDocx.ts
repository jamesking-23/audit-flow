// Word (.docx) export of the report, laid out like the CUC internal audit report (same parts and order as the
// on-screen report): portrait opening, landscape findings table, portrait optional back sections.
// Black-only, no brackets. Only the parts ticked in Report contents are included.
import {
  AlignmentType, BorderStyle, Document, Packer, Paragraph, Table, TableCell, TableRow,
  TextRun, WidthType, PageOrientation, Footer, Header, PageNumber, TabStopType,
} from 'docx';
import type { Audit } from './model';
import {
  clean, fmtUGX, sum, ratingCounts, keyObsForReport, findingsView, conditionsOf, isOn, groupedFindings,
  numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, deadlineText, trustSummary, localFunds, lossItems,
  periodText, defaultLetter, type Grid, type SectionKey, type FindingView,
} from './model';
import { CATEGORIES } from './data/keyObservations';
import { RATINGS, STANDARDS, OPINIONS, CONTROL_GROUPS, COMPLIANCE_GROUPS } from './data/library';

const BLACK = '000000';
const FONT = 'Arial';
const MONO = 'Consolas';
const line = (size = 4) => ({ style: BorderStyle.SINGLE, size, color: BLACK });
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const borders = { top: line(), bottom: line(), left: line(), right: line() };
const noBorders = { top: none, bottom: none, left: none, right: none };
const LINE = '____________________';
// Tick boxes in plain black text style (the \uFE0E stops Word from showing coloured emoji).
const ON = '\u2611\uFE0E';
const OFF = '\u2610\uFE0E';
const SYMBOL_FONT = 'Segoe UI Symbol';
/** A row of tick boxes: each box in Segoe UI Symbol (black, not emoji), labels in the report font. */
const ticks = (items: { on: boolean; label: string }[], o: { bold?: boolean; size?: number } = {}) =>
  items.flatMap((it, i) => [
    new TextRun({ text: `${i ? '    ' : ''}${it.on ? ON : OFF} `, font: SYMBOL_FONT, size: o.size ?? 19, color: BLACK, bold: o.bold }),
    run(it.label, { bold: o.bold, size: o.size }),
  ]);

type RunOpts = { bold?: boolean; italics?: boolean; size?: number; mono?: boolean; caps?: boolean };
const run = (text: string, o: RunOpts = {}) =>
  new TextRun({ text, bold: o.bold, italics: o.italics, size: o.size ?? 19, font: o.mono ? MONO : FONT, color: BLACK, allCaps: o.caps });
const p = (text: string, o: RunOpts & { center?: boolean; after?: number; before?: number } = {}) =>
  new Paragraph({ alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { before: o.before ?? 0, after: o.after ?? 80 }, children: [run(text, o)] });
const para = (children: TextRun[], o: { center?: boolean; after?: number } = {}) =>
  new Paragraph({ alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { after: o.after ?? 80 }, children });
/** Section heading: bold capitals with a rule underneath, as in the sample. */
const h2 = (text: string) => new Paragraph({
  spacing: { before: 300, after: 140 }, border: { bottom: { ...line(6), space: 3 } },
  children: [run(text, { bold: true, size: 23 })],
});
const h3 = (text: string) => p(text, { bold: true, size: 20, before: 160, after: 60 });
const val = (v?: string) => clean(v) || LINE;

function cell(content: string | (Paragraph | Table)[], o: { bold?: boolean; right?: boolean; center?: boolean; width?: number; span?: number; mono?: boolean; head?: boolean; noBorder?: boolean } = {}) {
  const children = typeof content === 'string'
    ? [new Paragraph({ alignment: o.right ? AlignmentType.RIGHT : o.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [run(content, { bold: o.bold || o.head, size: o.head ? 17 : 18, mono: o.mono, caps: o.head })] })]
    : content;
  return new TableCell({
    borders: o.noBorder ? noBorders : borders,
    columnSpan: o.span,
    width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    children,
  });
}
/** Text that may hold several picked items (one per line): several print as bullets. */
const lines = (text: string, extra?: string) => {
  const items = (text ?? '').split('\n').map(clean).filter(Boolean);
  const ps = (items.length ? items : ['']).map((x) => new Paragraph({ children: [run(items.length > 1 ? `• ${x}` : x, { size: 18 })] }));
  if (extra) ps.push(new Paragraph({ children: [run(extra, { size: 18 })] }));
  return ps;
};
const table = (rows: TableRow[], width = 100) => new Table({ width: { size: width, type: WidthType.PERCENTAGE }, rows });
const row = (cells: TableCell[]) => new TableRow({ children: cells, cantSplit: true });
const headRow = (labels: string[], widths?: number[], rightFrom = 99) =>
  row(labels.map((l, i) => cell(l, { head: true, width: widths?.[i], right: i >= rightFrom })));
const num = (v: string) => cell(v, { right: true, mono: true });
const lv = (label: string, v?: string, mono = false) => new Paragraph({ spacing: { after: 40 }, children: [run(`${label}: `, { bold: true, size: 18 }), run(val(v), { size: 18, mono: mono && !!clean(v) })] });

/** A table pasted from Excel, exactly as pasted. */
function gridTable(g: Grid, totals = false) {
  const isNum = numericCols(g);
  const tot = gridTotals(g);
  const rows = [row(g.headers.map((h, i) => cell(clean(h), { head: true, right: isNum[i] }))),
    ...g.rows.map((r) => row(r.map((c, i) => (isNum[i] ? num(fmtCell(c, true)) : cell(fmtCell(c, false))))))];
  if (totals && tot.some((t) => t !== null)) rows.push(row(tot.map((t, i) => cell(t !== null ? fmtUGX(t) : i === totalLabelCol(g) ? 'TOTAL' : '', { bold: true, right: t !== null, mono: t !== null }))));
  return table(rows);
}

/** Lines of text as separate paragraphs. */
const paras = (text: string, size = 18) => (text ?? '').split('\n').map(clean).filter(Boolean).map((x) => new Paragraph({ spacing: { after: 60 }, children: [run(x, { size })] }));
const underlined = (text: string) => new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text, bold: true, underline: {}, size: 18, font: FONT, color: BLACK })] });

/** Build the Word report. `author` (the auditor's name from My details) is written into the file's properties. */
export async function buildDocx(a: Audit, author = '', footerText = 'SDA Church CUC Audit Service'): Promise<ArrayBuffer> {
  const m = a.meta;
  const on = (k: SectionKey) => isOn(a, k);
  const counts = ratingCounts(a);
  const fv = findingsView(a);
  const cu = a.custom ?? {};
  const letter = a.letter ?? defaultLetter();
  const tIn = cu.income ? gridMainTotal(cu.income) : sum(a.income.map((r) => r.amount));
  const tEx = cu.expenditure ? gridMainTotal(cu.expenditure) : sum(a.expenditure.map((r) => r.amount));
  const tCol = sum(a.tithe.map((r) => r.collected));
  const tRem = sum(a.tithe.map((r) => r.remitted));
  const opinion = OPINIONS.find((o) => o.id === a.opinion);
  const church = clean(m.churchName).toUpperCase();
  const period = periodText(m);
  const front: (Paragraph | Table)[] = [];
  const land: (Paragraph | Table)[] = [];
  const back: (Paragraph | Table)[] = [];

  // ---------- Opening ----------
  // Addressee opens the report; it joins the landscape pages when no other portrait part is ticked.
  const frontOther = (['engagement', 'standards', 'scope', 'opinion', 'ratings', 'keyObs', 'income', 'tithe', 'controls', 'compliance'] as SectionKey[]).some((k) => on(k));
  const addressTo = frontOther ? front : land;
  if (on('addressee')) {
    paras(letter.addressee, 19).forEach((x) => addressTo.push(x));
    addressTo.push(p(clean(letter.date || m.reportDate) || LINE, { before: 120, after: 200 }));
  }
  if (on('engagement')) {
    front.push(h2('AUDIT ENGAGEMENT DETAILS'));
    front.push(table([
      headRow(['Audit Entity Information', 'Audit Team Information'], [50, 50]),
      row([
        cell([
          lv('Church / Entity Name', church), lv('Physical Address', m.address), lv('District / Region', m.district),
          lv('Registration No.', m.regNo), lv('NGO Bureau No.', m.ngoNo), lv('Church Treasurer', m.treasurer),
          lv('Church Board Chairperson', m.chairperson), lv('Audit Period', period), lv('Field Visit Date(s)', m.fieldVisit),
        ], { width: 50 }),
        cell([
          lv('Lead Auditor Name', m.leadAuditor), lv('ICPAU Membership No.', m.icpauNo), lv('Supporting Auditors', m.supportingAuditors),
          lv('Audit Supervisor', m.supervisor), lv('Conference Treasurer', m.confTreasurer), lv('Report Reference No.', m.refNo, true),
          lv('Date Report Issued', m.reportDate),
        ], { width: 50 }),
      ]),
    ]));
  }
  if (on('standards')) {
    front.push(h3('Audit Standards and Basis'));
    front.push(p('The audit was conducted in accordance with:'));
    STANDARDS.forEach((s) => front.push(new Paragraph({ bullet: { level: 0 }, spacing: { after: 20 }, children: [run(s, { size: 18 })] })));
  }
  if (on('scope')) {
    front.push(h3('Scope of the Audit'));
    if (cu.scope) front.push(gridTable(cu.scope));
    else front.push(table([headRow(['Audit Area / Financial Cycle', 'Included in Scope', 'Remarks / Limitation'], [45, 17, 38]),
      ...a.scope.map((r) => row([cell(clean(r.area)), cell(clean(r.included), { center: true }), cell(clean(r.remarks))]))]));
  }
  if (on('opinion') || on('ratings') || on('keyObs')) front.push(h2('EXECUTIVE SUMMARY'));
  if (on('opinion')) {
    front.push(h3('Overall Audit Opinion'));
    front.push(para(ticks(OPINIONS.map((o) => ({ on: a.opinion === o.id, label: o.label })))));
  }
  if (on('ratings')) {
    front.push(h3('Summary of Findings by Risk Rating'));
    front.push(table([headRow(['Risk Rating', 'Definition', 'No. Found', 'No. Repeated', 'Action Required Within'], [18, 36, 11, 13, 22]),
      ...RATINGS.map((r, i) => row([cell(r.label, { bold: true }), cell(r.definition), cell(String(counts[i].found), { center: true, mono: true }), cell(String(counts[i].repeated), { center: true, mono: true }), cell(r.within)])),
      row([cell('TOTAL', { bold: true }), cell(''), cell(String(fv.length), { center: true, bold: true, mono: true }), cell(String(fv.filter((f) => f.repeated).length), { center: true, bold: true, mono: true }), cell('')])]));
  }
  if (on('keyObs')) {
    front.push(h3('Key Observations'));
    const kobs = keyObsForReport(a);
    if (!kobs.length) front.push(p('No key observations recorded.'));
    kobs.forEach((k, i) => {
      front.push(p(`${i + 1}. ${clean(k.title)}`, { bold: true, size: 20, before: 100, after: 40 }));
      const rowsK = ([['CONDITION', conditionsOf(k)], ['CAUSE', k.causes], ['RISK', k.risks], ['ACTION REQUIRED', k.actions]] as [string, string[]][])
        .filter(([, items]) => items.some((x) => clean(x)))
        .map(([label, items]) => {
          const vals = items.map(clean).filter(Boolean);
          return row([
            cell(label, { bold: true, width: 22, noBorder: true }),
            cell(vals.map((v) => new Paragraph({ children: [run(vals.length > 1 ? `• ${v}` : v, { size: 18 })] })), { width: 78, noBorder: true }),
          ]);
        });
      if (rowsK.length) front.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }, rows: rowsK }));
    });
  }
  if (on('income') || on('tithe')) front.push(h2('FINANCIAL PERFORMANCE OVERVIEW'));
  if (on('income')) {
    front.push(h3('Income Analysis'));
    front.push(cu.income ? gridTable(cu.income, true) : table([headRow(['Income Category', 'Actual (UGX)'], [60, 40], 1),
      ...a.income.map((r) => row([cell(clean(r.category).toUpperCase()), num(fmtUGX(r.amount))])),
      row([cell('TOTAL INCOME', { bold: true }), cell(fmtUGX(tIn), { right: true, bold: true, mono: true })])], 60));
    front.push(h3('Expenditure Analysis'));
    front.push(cu.expenditure ? gridTable(cu.expenditure, true) : table([headRow(['Expenditure Category', 'Actual (UGX)'], [60, 40], 1),
      ...a.expenditure.map((r) => row([cell(clean(r.category).toUpperCase()), num(fmtUGX(r.amount))])),
      row([cell('TOTAL EXPENDITURE', { bold: true }), cell(fmtUGX(tEx), { right: true, bold: true, mono: true })])], 60));
    front.push(para([run('NET SURPLUS / (DEFICIT): ', { bold: true }), run(`UGX ${fmtUGX(tIn - tEx)}`, { bold: true, mono: true })]));
  }
  if (on('tithe')) {
    front.push(h3('Tithe Remittance Compliance Schedule'));
    front.push(cu.tithe ? gridTable(cu.tithe, true) : table([headRow(['Month', 'Collected (UGX)', 'Remitted (UGX)'], [34, 33, 33], 1),
      ...a.tithe.map((r) => row([cell(r.month), num(fmtUGX(r.collected)), num(fmtUGX(r.remitted))])),
      row([cell('TOTAL', { bold: true }), cell(fmtUGX(tCol), { right: true, bold: true, mono: true }), cell(fmtUGX(tRem), { right: true, bold: true, mono: true })])], 60));
    front.push(p('Per SDA Working Policy: tithe must be remitted to the Conference within 30 days of collection.', { italics: true, size: 15, before: 60 }));
  }
  if (on('controls')) {
    front.push(h2('INTERNAL CONTROLS ASSESSMENT'));
    if (cu.controls) front.push(gridTable(cu.controls));
    else {
      const ctrlRows = [headRow(['Control Activity', 'Rating', 'Risk Level'], [70, 14, 16])];
      [...CONTROL_GROUPS, ...new Set(a.controls.map((c) => c.group).filter((g) => !CONTROL_GROUPS.includes(g)))].forEach((g) => {
        const rs = a.controls.filter((c) => c.group === g);
        if (!rs.length) return;
        ctrlRows.push(row([cell(g.toUpperCase(), { bold: true, span: 3 })]));
        rs.forEach((c) => ctrlRows.push(row([cell(clean(c.activity)), cell(clean(c.rating), { center: true }), cell(clean(c.risk), { center: true })])));
      });
      front.push(table(ctrlRows));
    }
    front.push(p('Rating key: S = Satisfactory, NI = Needs Improvement, U = Unsatisfactory, NA = Not Applicable.', { italics: true, size: 15 }));
  }
  if (on('compliance')) {
    front.push(h2('STATUTORY & SDA COMPLIANCE CHECKLIST'));
    if (cu.compliance) front.push(gridTable(cu.compliance));
    else {
      const compRows = [headRow(['Compliance Requirement', 'Compliant (Yes / No / NA)'], [78, 22])];
      [...COMPLIANCE_GROUPS, ...new Set(a.compliance.map((c) => c.group).filter((g) => !COMPLIANCE_GROUPS.includes(g)))].forEach((g) => {
        const rs = a.compliance.filter((c) => c.group === g);
        if (!rs.length) return;
        compRows.push(row([cell(g.toUpperCase(), { bold: true, span: 2 })]));
        rs.forEach((c) => compRows.push(row([cell(clean(c.requirement)), cell(clean(c.status), { center: true })])));
      });
      front.push(table(compRows));
    }
  }

  // ---------- Findings matrix (landscape) ----------
  const W = [42, 21, 23, 14];
  const findingRow = (f: FindingView, letterTxt: string, cat?: string) => {
    const ob: (Paragraph | Table)[] = [];
    if (cat) ob.push(underlined(cat.toUpperCase()));
    const conds = (f.condition ?? '').split('\n').map(clean).filter(Boolean);
    ob.push(new Paragraph({ spacing: { after: 60 }, children: [run(letterTxt ? `${letterTxt} ` : '', { bold: true, size: 18 }), run(`${clean(f.title)}. `, { bold: true, size: 18 }), run(conds[0] ?? '', { size: 18 })] }));
    conds.slice(1).forEach((c) => ob.push(new Paragraph({ spacing: { after: 60 }, children: [run(c, { size: 18 })] })));
    if (clean(f.cause)) ob.push(new Paragraph({ spacing: { after: 60 }, children: [run('Cause: ', { bold: true, size: 18 }), run((f.cause ?? '').split('\n').map(clean).filter(Boolean).join(' '), { size: 18 })] }));
    const ev = cu[`ev:${f.id}`];
    if (f.showEvidence && (ev || f.evidence.length)) {
      ob.push(ev ? gridTable(ev, true) : table([headRow(['Date', 'Item / Voucher Description', 'Amount (UGX)'], [22, 50, 28], 2),
        ...f.evidence.map((e) => row([cell(clean(e.date)), cell(clean(e.description)), num(fmtUGX(e.amount))])),
        row([cell(''), cell('TOTAL', { bold: true }), cell(fmtUGX(sum(f.evidence.map((e) => e.amount))), { right: true, bold: true, mono: true })])]));
      ob.push(new Paragraph({ children: [] }));
    }
    if ((f.amount ?? 0) !== 0) ob.push(para([run(`${clean(f.amountLabel) || 'Financial loss'}: `, { bold: true, size: 18 }), run(`UGX ${fmtUGX(f.amount ?? 0)}`, { bold: true, size: 18, mono: true })]));
    if (on('ratingInFindings')) { const r = RATINGS.find((x) => x.id === f.rating); ob.push(p(`Risk rating: ${r?.label} — action within ${r?.within.toLowerCase()}.`, { size: 16 })); }
    const rec = paras(f.action);
    if (clean(f.owner) || clean(f.due)) rec.push(p(`Responsible: ${clean(f.owner) || LINE}. Deadline: ${deadlineText(f.due) || LINE}.`, { size: 16 }));
    return new TableRow({ children: [cell(ob, { width: W[0] }), cell(paras(f.risk), { width: W[1] }), cell(rec, { width: W[2] }), cell(f.showResponse ? paras(f.response) : [new Paragraph({ children: [] })], { width: W[3] })] });
  };
  const groups = groupedFindings(a, CATEGORIES);
  const trust = trustSummary(a);
  const clar = a.clarification;
  const lf = clar ? localFunds(clar) : null;
  const trustOn = on('trust') && (a.trustFunds ?? []).length > 0;
  const clarOn = on('clarification') && !!clar && (!!clean(clar.text) || !!lf?.filled);
  const policyIdx = groups.findIndex((g) => g.category === 'Policy Compliance');
  const insertAt = policyIdx >= 0 ? policyIdx + 1 : groups.findIndex((g) => CATEGORIES.indexOf(g.category as never) > CATEGORIES.indexOf('Policy Compliance'));
  const before = insertAt < 0 ? groups : groups.slice(0, insertAt);
  const after = insertAt < 0 ? [] : groups.slice(insertAt);
  const gRows = (gs: typeof groups) => gs.flatMap((g) => g.items.map(({ f, letter: l }, i) => findingRow(f, l, i === 0 ? g.category : undefined)));
  const money = (v: number | null) => num(fmtUGX(v));
  const trustRows = (): TableRow[] => {
    if (!trustOn) return [];
    const ob: (Paragraph | Table)[] = [underlined('POLICY COMPLIANCE'), underlined('TRUST FUNDS COLLECTIONS AND REMITTANCE'), ...paras(a.trustText?.intro ?? '')];
    trust.byYear.forEach((y) => {
      if (y.year) ob.push(p(`For the year ${clean(y.year)}:`, { bold: true, size: 18 }));
      ob.push(table([headRow(['Fund', 'Collected', 'Remitted', 'Outstanding'], [28, 24, 24, 24], 1),
        ...y.rows.map((r) => row([cell(clean(r.fund)), money(r.collections), money(r.remittances), money(r.outstanding)])),
        row([cell('TOTALS', { bold: true }), cell(fmtUGX(y.collections), { right: true, bold: true, mono: true }), cell(fmtUGX(y.remittances), { right: true, bold: true, mono: true }), cell(fmtUGX(y.outstanding), { right: true, bold: true, mono: true })])]));
      ob.push(new Paragraph({ children: [] }));
    });
    if (trust.byYear.length > 1) {
      ob.push(p('SUMMARY OF TRUST FUNDS NOT REMITTED', { bold: true, size: 18 }));
      ob.push(table([headRow(['Period', 'Collected', 'Remitted', 'Outstanding'], [28, 24, 24, 24], 1),
        ...trust.byYear.map((y) => row([cell(`Trust Funds ${clean(y.year)}`), money(y.collections), money(y.remittances), money(y.outstanding)])),
        row([cell('Total Trust Funds', { bold: true }), cell(fmtUGX(trust.collections), { right: true, bold: true, mono: true }), cell(fmtUGX(trust.remittances), { right: true, bold: true, mono: true }), cell(fmtUGX(trust.outstanding), { right: true, bold: true, mono: true })])]));
      ob.push(new Paragraph({ children: [] }));
    }
    const risk = paras(a.trustText?.risks ?? '');
    if (trust.outstanding > 0) risk.push(p(`Under-remittance of trust funds amounting to UGX ${fmtUGX(trust.outstanding)}.`, { size: 18 }));
    return [new TableRow({ children: [cell(ob, { width: W[0] }), cell(risk, { width: W[1] }), cell(paras(a.trustText?.recommendations ?? ''), { width: W[2] }), cell([new Paragraph({ children: [] })], { width: W[3] })] })];
  };
  const clarRows = (): TableRow[] => {
    if (!clarOn || !clar || !lf) return [];
    const ob: (Paragraph | Table)[] = [underlined('CLARIFICATION OF FINANCIAL IRREGULARITIES OBSERVED'), ...paras(clar.text)];
    if (clean(clar.response)) ob.push(para([run('Response received: ', { bold: true, size: 18 }), run(clean(clar.response), { size: 18 })]));
    if (lf.filled) {
      if (lf.balance !== 0) ob.push(p(`Local church funds of UGX ${fmtUGX(lf.balance)} were not accounted for during the period.`, { size: 18 }));
      const less = (v: number | null) => cell(v ? `- ${fmtUGX(v)}` : '', { right: true, mono: true });
      ob.push(table([
        row([cell('ANALYSIS OF LOCAL CHURCH FUNDS RECEIVED', { head: true, span: 2 })]),
        row([cell('TOTAL CASH COLLECTIONS', { width: 65 }), money(clar.totalCollections)]),
        row([cell('TRUST FUNDS REMITTED'), less(clar.trustRemitted)]),
        row([cell('CASH BALANCE AT LOCAL CHURCH', { bold: true }), cell(fmtUGX(lf.cashBalance), { right: true, bold: true, mono: true })]),
        row([cell('FUNDS NOT DECLARED'), less(clar.notDeclared)]),
        row([cell('FUNDS NOT BANKED'), less(clar.notBanked)]),
        row([cell('BALANCE', { bold: true }), cell(fmtUGX(lf.balance), { right: true, bold: true, mono: true })]),
      ], 80));
      ob.push(new Paragraph({ children: [] }));
    }
    paras(clar.note).forEach((x) => ob.push(x));
    return [new TableRow({ children: [cell(ob, { width: W[0] }), cell(paras(clar.risks), { width: W[1] }), cell(paras(clar.recommendations), { width: W[2] }), cell([new Paragraph({ children: [] })], { width: W[3] })] })];
  };
  if (on('findings') || trustOn || clarOn) {
    land.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: 'DETAILED AUDIT FINDINGS', bold: true, underline: {}, size: 22, font: FONT, color: BLACK })] }));
    if (clean(letter.intro)) land.push(p(clean(letter.intro), { after: 120 }));
    const headerRow = new TableRow({ tableHeader: true, cantSplit: true, children: ['Audit Observation', 'Risk/Implication', 'Recommendation', 'Agreed Action/Comment'].map((l, i) => cell(l, { bold: true, center: true, width: W[i] })) });
    const bodyRows = [...(on('findings') ? gRows(before) : []), ...trustRows(), ...clarRows(), ...(on('findings') ? gRows(after) : [])];
    if (bodyRows.length) land.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] }));
    else land.push(p('No findings recorded.'));
  }
  const losses = lossItems(a);
  if (on('lossSummary') && losses.length) {
    land.push(h3('Summary of Financial Loss and Exposure'));
    land.push(table([headRow(['Matter', 'Nature', 'Amount (UGX)'], [50, 28, 22], 2),
      ...losses.map((x) => row([cell(clean(x.label)), cell(clean(x.kind)), num(fmtUGX(x.amount))])),
      row([cell('TOTAL', { bold: true }), cell(''), cell(fmtUGX(losses.reduce((t, x) => t + x.amount, 0)), { right: true, bold: true, mono: true })])], 70));
  }
  if (on('closing')) {
    land.push(p('', { after: 120 }));
    paras(letter.closing, 19).forEach((x) => land.push(x));
    paras(letter.appreciation, 19).forEach((x) => land.push(x));
  }
  if (on('signoff')) {
    // Kept together on one page.
    const ccs = (letter.cc ?? '').split('\n').map(clean).filter(Boolean);
    const kp = (text: string, o: RunOpts & { before?: number; after?: number }, last = false) =>
      new Paragraph({ keepNext: !last, keepLines: true, spacing: { before: o.before ?? 0, after: o.after ?? 80 }, children: [run(text, o)] });
    land.push(kp('Signed:', { before: 200, after: 500 }));
    land.push(kp(clean(letter.signedBy || m.preparedBy || m.leadAuditor) || LINE, { bold: true, after: 20 }));
    land.push(kp(clean(letter.team), { after: 200 }, !ccs.length));
    ccs.forEach((c, i) => land.push(kp(`cc. ${c}`, { after: 20 }, i === ccs.length - 1)));
  }

  // ---------- Optional back sections ----------
  if (on('signatures')) {
    back.push(h2('AUDITOR’S FORMAL OPINION & SIGNATURES'));
    back.push(para([
      run('The financial statements and records of '), run(church || LINE, { bold: true }),
      run(' are the responsibility of the Church Treasurer and the Church Board. Based on the audit procedures performed, we issue '),
      ...(opinion ? [run(/^[AEIOU]/.test(opinion.id) ? 'an ' : 'a '), run(opinion.id, { bold: true }), run(' audit opinion')] : [run(`a ${LINE} audit opinion`)]),
      run('.'),
    ], { after: 120 }));
    if (opinion && a.opinion !== 'UNQUALIFIED' && clean(a.basisForOpinion)) back.push(para([run('Basis for opinion. ', { bold: true }), run(clean(a.basisForOpinion))]));
    const signLines = (title: string, name: string, designation?: string) => [
      p(title, { bold: true, size: 17, after: 100 }),
      para([run('Name: ', { bold: true, size: 18 }), run(clean(name).toUpperCase() || LINE, { size: 18 })]),
      para([run('Designation: ', { bold: true, size: 18 }), run(clean(designation) || LINE, { size: 18 })]),
      para([run('Signature & Date: ', { bold: true, size: 18 }), run(LINE, { size: 18 })]),
    ];
    back.push(table([
      row([cell(signLines('PREPARED BY — AUDITOR', m.preparedBy || m.leadAuditor, m.auditorDesignation), { width: 50 }), cell(signLines('REVIEWED BY — CONFERENCE TREASURER', m.confTreasurer, 'Conference Treasurer'), { width: 50 })]),
      row([cell([
        para([run('ACKNOWLEDGED BY — CHURCH BOARD CHAIRPERSON: ', { bold: true, size: 17 }), run(clean(m.chairperson).toUpperCase() || LINE, { size: 18 })]),
        para([run('Signature & Date: ', { bold: true, size: 18 }), run(`${LINE}${LINE}`, { size: 18 })]),
        p('Receiving this report does not imply acceptance of all findings. The Church Board Chairperson acknowledges receipt and undertakes to table this report at the next Board meeting within 14 days.', { italics: true, size: 15 }),
      ], { span: 2 })]),
    ]));
  }
  if (on('distribution')) {
    back.push(h2('REPORT DISTRIBUTION & ACTION TRACKING LOG'));
    if (cu.distribution) back.push(gridTable(cu.distribution));
    else back.push(table([headRow(['Recipient', 'Role / Position', 'Date Issued', 'Mode', 'Signature / Ack.'], [22, 30, 16, 14, 18]),
      ...a.distribution.map((d) => row([cell(clean(d.recipient)), cell(clean(d.role)), cell(clean(d.date)), cell(clean(d.mode)), cell(clean(d.ack))]))]));
  }
  if (on('verse')) {
    back.push(new Paragraph({ spacing: { before: 360 }, border: { top: { ...line(6), space: 8 } }, alignment: AlignmentType.CENTER,
      children: [run('“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2', { italics: true, size: 18 })] }));
    back.push(p('CONFIDENTIAL — Working papers retained for a minimum of 7 years per ICPAU requirements', { bold: true, center: true, size: 16 }));
  }

  // ---------- Running header and footer on every page ----------
  const year = (clean(m.periodTo).match(/(\d{4})/) || [])[1] ?? String(new Date().getFullYear());
  const hl = (t: string) => new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, bold: true, underline: {}, size: 19, font: FONT, color: BLACK })] });
  const header = () => new Header({ children: on('title') ? [hl(church || LINE), hl('AUDIT REPORT'), hl(`FOR THE PERIOD ${period || LINE}`), new Paragraph({ children: [] })] : [new Paragraph({ children: [] })] });
  const footer = (width: number) => new Footer({ children: [new Paragraph({
    border: { top: { ...line(6), space: 4 } },
    tabStops: [{ type: TabStopType.RIGHT, position: width }],
    children: [
      new TextRun({ text: `${clean(footerText)} ${year}`, italics: true, size: 15, font: FONT, color: BLACK }),
      new TextRun({ children: ['\tPage ', PageNumber.CURRENT], italics: true, size: 15, font: FONT, color: BLACK }),
    ],
  })] });
  const portrait = { size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT }, margin: { top: 1134, bottom: 1134, left: 964, right: 964, header: 500 } };
  // docx swaps width/height itself for landscape, so pass the portrait dimensions.
  const landscape = { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1134, bottom: 1020, left: 850, right: 850, header: 500 } };
  const sections = [
    ...(front.length ? [{ properties: { page: portrait }, headers: { default: header() }, footers: { default: footer(11906 - 964 * 2) }, children: front }] : []),
    ...(land.length ? [{ properties: { page: landscape }, headers: { default: header() }, footers: { default: footer(16838 - 850 * 2) }, children: land }] : []),
    ...(back.length ? [{ properties: { page: portrait }, headers: { default: header() }, footers: { default: footer(11906 - 964 * 2) }, children: back }] : []),
  ];
  if (!sections.length) sections.push({ properties: { page: portrait }, headers: { default: header() }, footers: { default: footer(11906 - 964 * 2) }, children: [p('Nothing is ticked in Report contents.')] });

  const who = clean(author) || 'Audit Flow';
  const doc = new Document({
    creator: who,
    lastModifiedBy: who,
    title: `Audit Report — ${clean(m.churchName) || 'Church'}${clean(m.refNo) ? ` (${clean(m.refNo)})` : ''}`,
    subject: 'Internal Audit Report — Central Uganda Conference',
    description: 'Prepared with Audit Flow',
    styles: { default: { document: { run: { font: FONT, color: BLACK, size: 19 } } } },
    sections,
  });
  const blob = await Packer.toBlob(doc);
  return blob.arrayBuffer();
}
