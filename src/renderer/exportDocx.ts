// Word (.docx) export of the full report, laid out like the CUC sample report and following the same
// black-only, no-bracket rules as the on-screen report.
import {
  AlignmentType, BorderStyle, Document, Packer, Paragraph, Table, TableCell, TableRow,
  TextRun, WidthType, PageOrientation, Footer, PageNumber,
} from 'docx';
import type { Audit } from './model';
import {
  clean, fmtUGX, sum, ratingCounts, findingRef, keyObsForReport, findingsView,
  numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, deadlineText, type Grid,
} from './model';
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

/** Build the Word report. `author` (the auditor's name from My details) is written into the file's properties. */
export async function buildDocx(a: Audit, author = ''): Promise<ArrayBuffer> {
  const m = a.meta;
  const counts = ratingCounts(a);
  const fv = findingsView(a);
  const cu = a.custom ?? {};
  const tIn = cu.income ? gridMainTotal(cu.income) : sum(a.income.map((r) => r.amount));
  const tEx = cu.expenditure ? gridMainTotal(cu.expenditure) : sum(a.expenditure.map((r) => r.amount));
  const tCol = sum(a.tithe.map((r) => r.collected));
  const tRem = sum(a.tithe.map((r) => r.remitted));
  const opinion = OPINIONS.find((o) => o.id === a.opinion);
  const church = clean(m.churchName).toUpperCase();
  const body: (Paragraph | Table)[] = [];

  // ---------- Header block ----------
  body.push(p('CENTRAL UGANDA CONFERENCE  |  SEVENTH-DAY ADVENTIST CHURCH', { bold: true, center: true, size: 17, after: 60 }));
  body.push(p('INTERNAL AUDIT REPORT', { bold: true, center: true, size: 34, after: 20 }));
  body.push(p(church || LINE, { bold: true, center: true, size: 24, after: 40 }));
  body.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 200 }, border: { bottom: { ...line(12), space: 8 } },
    children: [run(`Audit Period: ${val(m.periodFrom)} to ${val(m.periodTo)}  |  Report Reference No.: ${val(m.refNo)}`, { size: 17, mono: true })],
  }));
  body.push(table([
    ['Prepared by:', [clean(m.auditorDesignation), clean(m.preparedBy || m.leadAuditor)].filter(Boolean).join(' — ') || LINE],
    ['Addressee:', 'Central Uganda Conference Management Committee'],
    ['Copy to:', 'Conference Treasurer  |  Church Board Chairperson'],
    ['Report Date:', val(m.reportDate)],
    ['Classification:', 'CONFIDENTIAL — FOR INTERNAL USE ONLY'],
  ].map(([k, v]) => row([cell(k, { bold: true, width: 28 }), cell(v, { bold: k === 'Classification:' })]))));

  // ---------- Section 1 ----------
  body.push(h2('SECTION 1 — AUDIT ENGAGEMENT DETAILS'));
  body.push(table([
    headRow(['Audit Entity Information', 'Audit Team Information'], [50, 50]),
    row([
      cell([
        lv('Church / Entity Name', church), lv('Physical Address', m.address), lv('District / Region', m.district),
        lv('Registration No.', m.regNo), lv('NGO Bureau No.', m.ngoNo), lv('Church Treasurer', m.treasurer),
        lv('Church Board Chairperson', m.chairperson),
        lv('Audit Period', m.periodFrom || m.periodTo ? `${clean(m.periodFrom)} to ${clean(m.periodTo)}` : ''),
        lv('Field Visit Date(s)', m.fieldVisit),
      ], { width: 50 }),
      cell([
        lv('Lead Auditor Name', m.leadAuditor), lv('ICPAU Membership No.', m.icpauNo), lv('Supporting Auditors', m.supportingAuditors),
        lv('Audit Supervisor', m.supervisor), lv('Conference Treasurer', m.confTreasurer), lv('Report Reference No.', m.refNo, true),
        lv('Date Report Issued', m.reportDate),
      ], { width: 50 }),
    ]),
  ]));
  body.push(h3('1.1 Audit Standards and Basis'));
  body.push(p('The audit was conducted in accordance with:'));
  STANDARDS.forEach((s) => body.push(new Paragraph({ bullet: { level: 0 }, spacing: { after: 20 }, children: [run(s, { size: 18 })] })));
  body.push(h3('1.2 Scope of the Audit'));
  if (cu.scope) body.push(gridTable(cu.scope));
  else body.push(table([headRow(['Audit Area / Financial Cycle', 'Included in Scope', 'Remarks / Limitation'], [45, 17, 38]),
    ...a.scope.map((r) => row([cell(clean(r.area)), cell(clean(r.included), { center: true }), cell(clean(r.remarks))]))]));

  // ---------- Section 2 ----------
  body.push(h2('SECTION 2 — EXECUTIVE SUMMARY'));
  body.push(h3('2.1 Overall Audit Opinion'));
  body.push(para(ticks(OPINIONS.map((o) => ({ on: a.opinion === o.id, label: o.label })))));
  body.push(h3('2.2 Summary of Findings by Risk Rating'));
  body.push(table([headRow(['Risk Rating', 'Definition', 'No. Found', 'No. Repeated', 'Action Required Within'], [18, 36, 11, 13, 22]),
    ...RATINGS.map((r, i) => row([cell(r.label, { bold: true }), cell(r.definition), cell(String(counts[i].found), { center: true, mono: true }), cell(String(counts[i].repeated), { center: true, mono: true }), cell(r.within)])),
    row([cell('TOTAL', { bold: true }), cell(''), cell(String(fv.length), { center: true, bold: true, mono: true }), cell(String(fv.filter((f) => f.repeated).length), { center: true, bold: true, mono: true }), cell('')])]));
  body.push(h3('2.3 Key Observations'));
  const kobs = keyObsForReport(a);
  if (!kobs.length) body.push(p('No key observations recorded.'));
  kobs.forEach((k, i) => {
    body.push(p(`${i + 1}. ${clean(k.title)}`, { bold: true, size: 20, before: 100, after: 40 }));
    const rowsK = ([['CONDITION', k.condition ? [k.condition] : []], ['CAUSE', k.causes], ['RISK', k.risks], ['ACTION REQUIRED', k.actions]] as [string, string[]][]).map(([label, items]) => {
      const vals = items.map(clean).filter(Boolean);
      return row([
        cell(label, { bold: true, width: 22, noBorder: true }),
        cell((vals.length ? vals : [LINE]).map((v) => new Paragraph({ children: [run(vals.length > 1 ? `• ${v}` : v, { size: 18 })] })), { width: 78, noBorder: true }),
      ]);
    });
    body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }, rows: rowsK }));
  });

  // ---------- Section 3: income and tithe side by side, then expenditure ----------
  body.push(h2('SECTION 3 — FINANCIAL PERFORMANCE OVERVIEW'));
  const income = cu.income ? gridTable(cu.income, true) : table([headRow(['Income Category', 'Actual (UGX)'], [60, 40], 1),
    ...a.income.map((r) => row([cell(clean(r.category).toUpperCase()), num(fmtUGX(r.amount))])),
    row([cell('TOTAL INCOME', { bold: true }), cell(fmtUGX(tIn), { right: true, bold: true, mono: true })])]);
  const tithe = cu.tithe ? gridTable(cu.tithe, true) : table([headRow(['Month', 'Collected (UGX)', 'Remitted (UGX)'], [34, 33, 33], 1),
    ...a.tithe.map((r) => row([cell(r.month), num(fmtUGX(r.collected)), num(fmtUGX(r.remitted))])),
    row([cell('TOTAL', { bold: true }), cell(fmtUGX(tCol), { right: true, bold: true, mono: true }), cell(fmtUGX(tRem), { right: true, bold: true, mono: true })])]);
  body.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
    rows: [new TableRow({ children: [
      cell([h3('3.1 Income Analysis'), income, new Paragraph({ children: [] })], { width: 50, noBorder: true }),
      cell([h3('3.3 Tithe Remittance Compliance Schedule'), tithe, p('Per SDA Working Policy: tithe must be remitted to the Conference within 30 days of collection.', { italics: true, size: 15, before: 60 })], { width: 50, noBorder: true }),
    ] })],
  }));
  body.push(h3('3.2 Expenditure Analysis'));
  if (cu.expenditure) {
    body.push(gridTable(cu.expenditure, true));
    body.push(para([run('NET SURPLUS / (DEFICIT): ', { bold: true }), run(`UGX ${fmtUGX(tIn - tEx)}`, { bold: true, mono: true })]));
  } else {
    body.push(table([headRow(['Expenditure Category', 'Actual (UGX)'], [60, 40], 1),
      ...a.expenditure.map((r) => row([cell(clean(r.category).toUpperCase()), num(fmtUGX(r.amount))])),
      row([cell('TOTAL EXPENDITURE', { bold: true }), cell(fmtUGX(tEx), { right: true, bold: true, mono: true })]),
      row([cell('NET SURPLUS / (DEFICIT)', { bold: true }), cell(fmtUGX(tIn - tEx), { right: true, bold: true, mono: true })])], 50));
  }

  // ---------- Section 4 ----------
  body.push(h2('SECTION 4 — INTERNAL CONTROLS ASSESSMENT'));
  if (cu.controls) body.push(gridTable(cu.controls));
  else {
    const ctrlRows = [headRow(['Control Activity', 'Rating', 'Risk Level'], [70, 14, 16])];
    [...CONTROL_GROUPS, ...new Set(a.controls.map((c) => c.group).filter((g) => !CONTROL_GROUPS.includes(g)))].forEach((g) => {
      const rs = a.controls.filter((c) => c.group === g);
      if (!rs.length) return;
      ctrlRows.push(row([cell(g.toUpperCase(), { bold: true, span: 3 })]));
      rs.forEach((c) => ctrlRows.push(row([cell(clean(c.activity)), cell(clean(c.rating), { center: true }), cell(clean(c.risk), { center: true })])));
    });
    body.push(table(ctrlRows));
  }
  body.push(p('Rating key: S = Satisfactory, NI = Needs Improvement, U = Unsatisfactory, NA = Not Applicable.', { italics: true, size: 15 }));

  // ---------- Section 5: one table per finding, header row carries number, reference and rating ----------
  body.push(h2('SECTION 5 — DETAILED AUDIT FINDINGS'));
  if (!fv.length) body.push(p('No findings recorded.'));
  fv.forEach((f, i) => {
    const head = new TableCell({
      columnSpan: 2, borders: { top: line(12), bottom: line(12), left: line(12), right: line(12) }, margins: { top: 90, bottom: 90, left: 110, right: 110 },
      children: [new Paragraph({ keepNext: true, keepLines: true, children: [
        run(`FINDING ${i + 1}  |  Ref: `, { bold: true, size: 18 }), run(findingRef(a, i), { bold: true, size: 18, mono: true }),
        run(`${f.repeated ? '  |  REPEATED' : ''}    Rating: `, { bold: true, size: 18 }),
        ...ticks(RATINGS.map((r) => ({ on: f.rating === r.id, label: r.id === 'MINOR' ? 'MINOR' : r.label })), { bold: true, size: 18 }),
      ] })],
    });
    const due = clean(f.due);
    const respLine = clean(f.owner) || due ? `Responsible: ${clean(f.owner) || LINE}. Deadline: ${deadlineText(due) || LINE}.` : undefined;
    const rows = [
      new TableRow({ children: [head], cantSplit: true }),
      row([cell('Audit Area / Financial Cycle', { bold: true, width: 30 }), cell(clean(f.area) || LINE)]),
      row([cell('Finding Title', { bold: true }), cell(clean(f.title), { bold: true })]),
      row([cell('CONDITION', { bold: true }), cell(lines(f.condition))]),
      row([cell('CAUSE', { bold: true }), cell(lines(f.cause))]),
      row([cell('RISK', { bold: true }), cell(lines(f.risk))]),
      row([cell('ACTION REQUIRED', { bold: true }), cell(lines(f.action, respLine))]),
    ];
    const ev = cu[`ev:${f.id}`];
    if (f.showEvidence && (ev || f.evidence.length)) {
      const evTable = ev ? gridTable(ev, true) : table([headRow(['Date', 'Item / Voucher Description', 'Amount (UGX)'], [20, 54, 26], 2),
        ...f.evidence.map((e) => row([cell(clean(e.date)), cell(clean(e.description)), num(fmtUGX(e.amount))])),
        row([cell(''), cell('TOTAL', { bold: true }), cell(fmtUGX(sum(f.evidence.map((e) => e.amount))), { right: true, bold: true, mono: true })])]);
      rows.push(row([cell('EVIDENCE SCHEDULE', { bold: true }), cell([evTable, new Paragraph({ children: [] })])]));
    }
    if (f.showResponse) rows.push(row([cell('AGREED ACTION / MANAGEMENT RESPONSE', { bold: true }), cell(clean(f.response) || LINE)]));
    body.push(table(rows));
    body.push(p('', { after: 140 }));
  });
  if (a.includeMatrix && fv.length) {
    body.push(h3('Management Response Matrix'));
    body.push(table([headRow(['Audit Observation', 'Risk / Implication', 'Recommendation', 'Agreed Action / Comment'], [25, 25, 25, 25]),
      ...fv.map((f) => row([cell(clean(f.title)), cell(lines(f.risk)), cell(lines(f.action)), cell(clean(f.response))]))]));
  }

  // ---------- Section 6 ----------
  body.push(h2('SECTION 6 — STATUTORY & SDA COMPLIANCE CHECKLIST'));
  if (cu.compliance) body.push(gridTable(cu.compliance));
  else {
    const compRows = [headRow(['Compliance Requirement', 'Compliant (Yes / No / NA)'], [78, 22])];
    [...COMPLIANCE_GROUPS, ...new Set(a.compliance.map((c) => c.group).filter((g) => !COMPLIANCE_GROUPS.includes(g)))].forEach((g) => {
      const rs = a.compliance.filter((c) => c.group === g);
      if (!rs.length) return;
      compRows.push(row([cell(g.toUpperCase(), { bold: true, span: 2 })]));
      rs.forEach((c) => compRows.push(row([cell(clean(c.requirement)), cell(clean(c.status), { center: true })])));
    });
    body.push(table(compRows));
  }

  // ---------- Section 7 ----------
  body.push(h2('SECTION 7 — AUDITOR’S FORMAL OPINION & SIGNATURES'));
  const refs = fv.map((_, i) => findingRef(a, i));
  body.push(para([
    run('The financial statements and records of '), run(church || LINE, { bold: true }),
    run(' are the responsibility of the Church Treasurer and the Church Board. Based on the audit procedures performed, we issue '),
    ...(opinion ? [run(/^[AEIOU]/.test(opinion.id) ? 'an ' : 'a '), run(opinion.id, { bold: true }), run(' audit opinion')] : [run(`a ${LINE} audit opinion`)]),
    ...(refs.length && a.opinion !== 'UNQUALIFIED' ? [run(' with reference to findings: '), run(refs.join(', '), { mono: true })] : []),
    run('.'),
  ], { after: 120 }));
  if (opinion && a.opinion !== 'UNQUALIFIED' && clean(a.basisForOpinion)) body.push(para([run('Basis for opinion. ', { bold: true }), run(clean(a.basisForOpinion))]));
  const signLines = (title: string, name: string, designation?: string) => [
    p(title, { bold: true, size: 17, after: 100 }),
    para([run('Name: ', { bold: true, size: 18 }), run(clean(name).toUpperCase() || LINE, { size: 18 })]),
    para([run('Designation: ', { bold: true, size: 18 }), run(clean(designation) || LINE, { size: 18 })]),
    para([run('Signature & Date: ', { bold: true, size: 18 }), run(LINE, { size: 18 })]),
  ];
  body.push(table([
    row([cell(signLines('PREPARED BY — AUDITOR', m.preparedBy || m.leadAuditor, m.auditorDesignation), { width: 50 }), cell(signLines('REVIEWED BY — CONFERENCE TREASURER', m.confTreasurer, 'Conference Treasurer'), { width: 50 })]),
    row([cell([
      para([run('ACKNOWLEDGED BY — CHURCH BOARD CHAIRPERSON: ', { bold: true, size: 17 }), run(clean(m.chairperson).toUpperCase() || LINE, { size: 18 })]),
      para([run('Signature & Date: ', { bold: true, size: 18 }), run(`${LINE}${LINE}`, { size: 18 })]),
      p('Receiving this report does not imply acceptance of all findings. The Church Board Chairperson acknowledges receipt and undertakes to table this report at the next Board meeting within 14 days.', { italics: true, size: 15 }),
    ], { span: 2 })]),
  ]));

  // ---------- Section 8 ----------
  body.push(h2('SECTION 8 — REPORT DISTRIBUTION & ACTION TRACKING LOG'));
  if (cu.distribution) body.push(gridTable(cu.distribution));
  else body.push(table([headRow(['Recipient', 'Role / Position', 'Date Issued', 'Mode', 'Signature / Ack.'], [22, 30, 16, 14, 18]),
    ...a.distribution.map((d) => row([cell(clean(d.recipient)), cell(clean(d.role)), cell(clean(d.date)), cell(clean(d.mode)), cell(clean(d.ack))]))]));

  // ---------- Closing ----------
  body.push(new Paragraph({ spacing: { before: 360 }, border: { top: { ...line(6), space: 8 } }, alignment: AlignmentType.CENTER,
    children: [run('“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2', { italics: true, size: 18 })] }));
  body.push(p('CONFIDENTIAL — Working papers retained for a minimum of 7 years per ICPAU requirements', { bold: true, center: true, size: 16 }));

  const who = clean(author) || 'Audit Flow';
  const doc = new Document({
    creator: who,
    lastModifiedBy: who,
    title: `Internal Audit Report — ${clean(m.churchName) || 'Church'}${clean(m.refNo) ? ` (${clean(m.refNo)})` : ''}`,
    subject: 'Internal Audit Report — Central Uganda Conference',
    description: 'Prepared with Audit Flow',
    styles: { default: { document: { run: { font: FONT, color: BLACK, size: 19 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT }, margin: { top: 1134, bottom: 1134, left: 964, right: 964 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
        new TextRun({ children: [`${clean(m.refNo) ? `${clean(m.refNo)}  |  ` : ''}Page `, PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], size: 15, font: FONT, color: BLACK }),
      ] })] }) },
      children: body,
    }],
  });
  const blob = await Packer.toBlob(doc);
  return blob.arrayBuffer();
}
