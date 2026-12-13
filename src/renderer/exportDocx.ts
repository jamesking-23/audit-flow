// Word (.docx) export of the full report, following the same black-only, no-bracket rules.
import {
  AlignmentType, BorderStyle, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow,
  TextRun, WidthType, PageOrientation,
} from 'docx';
import type { Audit } from './model';
import { clean, fmtUGX, sum, ratingCounts, findingRef, keyObsForReport, findingsView, numericCols, gridTotals, fmtCell, gridMainTotal, totalLabelCol, type Grid } from './model';
import { RATINGS, STANDARDS, OPINIONS, MANAGEMENT_RESPONSIBILITY, CONTROL_GROUPS, COMPLIANCE_GROUPS } from './data/library';

const BLACK = '000000';
const FONT = 'Times New Roman';
const border = { style: BorderStyle.SINGLE, size: 4, color: BLACK };
const borders = { top: border, bottom: border, left: border, right: border };
const LINE = '____________________';

const run = (text: string, o: { bold?: boolean; italics?: boolean; size?: number } = {}) =>
  new TextRun({ text, bold: o.bold, italics: o.italics, size: o.size ?? 21, font: FONT, color: BLACK });
const p = (text: string, o: { bold?: boolean; center?: boolean; size?: number; italics?: boolean; after?: number } = {}) =>
  new Paragraph({ alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { after: o.after ?? 80 }, children: [run(text, o)] });
const h2 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 }, children: [run(text, { bold: true, size: 24 })] });
const h3 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 80 }, children: [run(text, { bold: true, size: 22 })] });
const val = (v: string) => clean(v) || LINE;

function cell(text: string, o: { bold?: boolean; right?: boolean; center?: boolean; width?: number; span?: number } = {}) {
  return new TableCell({
    borders,
    columnSpan: o.span,
    width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children: [new Paragraph({ alignment: o.right ? AlignmentType.RIGHT : o.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [run(text, { bold: o.bold, size: 19 })] })],
  });
}
/** A cell for text that may hold several picked items (one per line): several print as bullets. */
function multi(text: string, o: { width?: number } = {}) {
  const items = (text ?? '').split('\n').map(clean).filter(Boolean);
  return new TableCell({
    borders, width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children: (items.length ? items : ['']).map((x) => new Paragraph({ children: [run(items.filter((y) => !y.startsWith('Responsible:')).length > 1 && !x.startsWith('Responsible:') ? `• ${x}` : x, { size: 19 })] })),
  });
}
const table = (rows: TableRow[]) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
const row = (cells: TableCell[]) => new TableRow({ children: cells });
const headRow = (labels: string[], widths?: number[], rightFrom = 99) =>
  row(labels.map((l, i) => cell(l, { bold: true, width: widths?.[i], right: i >= rightFrom })));

/** A table pasted from Excel, exactly as pasted. */
function gridTable(g: Grid, totals = false) {
  const num = numericCols(g);
  const tot = gridTotals(g);
  const rows = [row(g.headers.map((h, i) => cell(clean(h), { bold: true, right: num[i] }))),
    ...g.rows.map((r) => row(r.map((c, i) => cell(fmtCell(c, num[i]), { right: num[i] }))))];
  if (totals && tot.some((t) => t !== null)) rows.push(row(tot.map((t, i) => cell(t !== null ? fmtUGX(t) : i === totalLabelCol(g) ? 'TOTAL' : '', { bold: true, right: t !== null }))));
  return table(rows);
}

export async function buildDocx(a: Audit): Promise<ArrayBuffer> {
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

  // Header block
  body.push(p('CENTRAL UGANDA CONFERENCE', { bold: true, center: true, after: 0 }));
  body.push(p('SEVENTH-DAY ADVENTIST CHURCH', { bold: true, center: true, after: 200 }));
  body.push(p(`INTERNAL AUDIT REPORT${church ? ` — ${church}` : ''}`, { bold: true, center: true, size: 28, after: 200 }));
  body.push(table([
    ['Audit Period', `From ${val(m.periodFrom)} to ${val(m.periodTo)}`],
    ['Report Reference No.', val(m.refNo)],
    ['Prepared by', val(m.preparedBy || m.leadAuditor)],
    ['Addressee', 'Central Uganda Conference Management Committee'],
    ['Copy to', 'Conference Treasurer | Church Board Chairperson'],
    ['Report Date', val(m.reportDate)],
    ['Classification', 'CONFIDENTIAL — FOR INTERNAL USE ONLY'],
  ].map(([k, v]) => row([cell(k, { bold: true, width: 30 }), cell(v, { bold: k === 'Classification' })]))));

  // Section 1
  body.push(h2('SECTION 1 — AUDIT ENGAGEMENT DETAILS'));
  body.push(table([
    row([cell('Audit Entity Information', { bold: true, span: 2 }), cell('Audit Team Information', { bold: true, span: 2 })]),
    ...[
      ['Church Name', m.churchName, 'Lead Auditor', m.leadAuditor],
      ['Physical Address', m.address, 'ICPAU Membership No.', m.icpauNo],
      ['District / Region', m.district, 'Supporting Auditors', m.supportingAuditors],
      ['Registration No.', m.regNo, 'Audit Supervisor', m.supervisor],
      ['NGO Bureau No.', m.ngoNo, 'Conference Treasurer', m.confTreasurer],
      ['Church Treasurer', m.treasurer, 'Report Reference No.', m.refNo],
      ['Board Chairperson', m.chairperson, 'Report Issued Date', m.reportDate],
      ['Audit Period', m.periodFrom || m.periodTo ? `${clean(m.periodFrom)} to ${clean(m.periodTo)}` : '', 'Field Visit Dates', m.fieldVisit],
    ].map((r) => row([cell(r[0], { bold: true }), cell(clean(r[1])), cell(r[2], { bold: true }), cell(clean(r[3]))])),
  ]));
  body.push(h3('1.1 Audit Standards and Basis'));
  body.push(p('The audit was conducted in accordance with:'));
  STANDARDS.forEach((s) => body.push(new Paragraph({ bullet: { level: 0 }, children: [run(s)] })));
  body.push(h3('1.2 Scope of the Audit'));
  if (cu.scope) body.push(gridTable(cu.scope));
  else body.push(table([headRow(['Audit Area / Financial Cycle', 'Included in Scope', 'Remarks / Limitation'], [45, 17, 38]),
    ...a.scope.map((r) => row([cell(clean(r.area)), cell(clean(r.included), { center: true }), cell(clean(r.remarks))]))]));

  // Section 2
  body.push(h2('SECTION 2 — EXECUTIVE SUMMARY'));
  body.push(h3('2.1 Overall Audit Opinion'));
  body.push(table(OPINIONS.map((o) => row([cell(o.label, { width: 82 }), cell(a.opinion === o.id ? '✓' : '', { center: true, bold: true })]))));
  body.push(h3('2.2 Summary of Findings by Risk Rating'));
  body.push(table([headRow(['RISK RATING', 'DEFINITION', 'NO. FOUND', 'NO. REPEATED', 'ACTION REQUIRED WITHIN'], [18, 36, 11, 13, 22]),
    ...RATINGS.map((r, i) => row([cell(r.label, { bold: true }), cell(r.definition), cell(String(counts[i].found), { center: true }), cell(String(counts[i].repeated), { center: true }), cell(r.within)])),
    row([cell('TOTAL', { bold: true }), cell(''), cell(String(fv.length), { center: true, bold: true }), cell(String(fv.filter((f) => f.repeated).length), { center: true, bold: true }), cell('')])]));
  body.push(h3('2.3 Key Observations'));
  const kobs = keyObsForReport(a);
  if (!kobs.length) body.push(p('No key observations recorded.'));
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noBorders = { top: none, bottom: none, left: none, right: none };
  kobs.forEach((k, i) => {
    body.push(p(`${i + 1}. ${clean(k.title)}`, { bold: true, size: 22, after: 40 }));
    const rowsK = ([['CONDITION', k.condition ? [k.condition] : []], ['CAUSE', k.causes], ['RISK', k.risks], ['ACTION REQUIRED', k.actions]] as [string, string[]][]).map(([label, items]) => {
      const vals = items.map(clean).filter(Boolean);
      return new TableRow({ children: [
        new TableCell({ borders: noBorders, width: { size: 22, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [run(label, { bold: true, size: 20 })] })] }),
        new TableCell({ borders: noBorders, width: { size: 78, type: WidthType.PERCENTAGE }, children: (vals.length ? vals : [LINE]).map((v) => new Paragraph({ children: [run(vals.length > 1 ? `• ${v}` : v, { size: 20 })] })) }),
      ] });
    });
    body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }, rows: rowsK }));
    body.push(p('', { after: 80 }));
  });

  // Section 3
  body.push(h2('SECTION 3 — FINANCIAL PERFORMANCE OVERVIEW'));
  body.push(h3('3.1 Income Analysis'));
  if (cu.income) body.push(gridTable(cu.income, true));
  else body.push(table([headRow(['Income Category', 'Actual (UGX)'], [68, 32], 1),
    ...a.income.map((r) => row([cell(clean(r.category)), cell(fmtUGX(r.amount), { right: true })])),
    row([cell('TOTAL INCOME', { bold: true }), cell(fmtUGX(tIn), { right: true, bold: true })])]));
  body.push(h3('3.2 Expenditure Analysis'));
  if (cu.expenditure) body.push(gridTable(cu.expenditure, true));
  else body.push(table([headRow(['Expenditure Category', 'Actual (UGX)'], [68, 32], 1),
    ...a.expenditure.map((r) => row([cell(clean(r.category)), cell(fmtUGX(r.amount), { right: true })])),
    row([cell('TOTAL EXPENDITURE', { bold: true }), cell(fmtUGX(tEx), { right: true, bold: true })]),
    row([cell('NET SURPLUS / (DEFICIT)', { bold: true }), cell(fmtUGX(tIn - tEx), { right: true, bold: true })])]));
  if (cu.expenditure) body.push(p(`NET SURPLUS / (DEFICIT): UGX ${fmtUGX(tIn - tEx)}`, { bold: true }));
  body.push(h3('3.3 Tithe Remittance Compliance Schedule'));
  if (cu.tithe) body.push(gridTable(cu.tithe, true));
  else body.push(table([headRow(['Month', 'Tithe Collected (UGX)', 'Amount Remitted (UGX)', 'Variance (UGX)'], [25, 25, 25, 25], 1),
    ...a.tithe.map((r) => row([cell(r.month), cell(fmtUGX(r.collected), { right: true }), cell(fmtUGX(r.remitted), { right: true }),
      cell(r.collected === null && r.remitted === null ? '' : fmtUGX((r.collected ?? 0) - (r.remitted ?? 0)), { right: true })])),
    row([cell('TOTAL', { bold: true }), cell(fmtUGX(tCol), { right: true, bold: true }), cell(fmtUGX(tRem), { right: true, bold: true }), cell(fmtUGX(tCol - tRem), { right: true, bold: true })])]));
  body.push(p('Note: GC Working Policy requires tithe to be remitted to the Conference within 30 days of the end of the month in which it was received.', { italics: true }));

  // Section 4
  body.push(h2('SECTION 4 — INTERNAL CONTROLS ASSESSMENT'));
  body.push(p('Rating key: S = Satisfactory, NI = Needs Improvement, U = Unsatisfactory, NA = Not Applicable.', { italics: true }));
  const ctrlRows = [headRow(['Control Activity', 'Rating', 'Risk Level'], [68, 16, 16])];
  const groupsUsed = [...CONTROL_GROUPS, ...new Set(a.controls.map((c) => c.group).filter((g) => !CONTROL_GROUPS.includes(g)))];
  groupsUsed.forEach((g) => {
    const rs = a.controls.filter((c) => c.group === g);
    if (!rs.length) return;
    ctrlRows.push(row([cell(g, { bold: true, span: 3 })]));
    rs.forEach((c) => ctrlRows.push(row([cell(clean(c.activity)), cell(clean(c.rating), { center: true }), cell(clean(c.risk), { center: true })])));
  });
  body.push(cu.controls ? gridTable(cu.controls) : table(ctrlRows));

  // Section 5
  body.push(h2('SECTION 5 — DETAILED AUDIT FINDINGS'));
  if (!fv.length) body.push(p('No findings recorded.'));
  fv.forEach((f, i) => {
    body.push(p(`FINDING ${i + 1} | Ref: ${findingRef(a, i)}${f.repeated ? ' | REPEATED' : ''}`, { bold: true, after: 40 }));
    body.push(p(RATINGS.map((r) => `${f.rating === r.id ? '☑' : '☐'} ${r.label}`).join('     ')));
    const rows = [
      ['Audit Area / Financial Cycle', clean(f.area)], ['Finding Title', clean(f.title)], ['CONDITION', f.condition],
      ['CAUSE', f.cause], ['RISK', f.risk],
      ['ACTION REQUIRED', `${f.action}${clean(f.owner) || clean(f.due) ? `\nResponsible: ${clean(f.owner) || '—'}. Due: ${clean(f.due) || '—'}.` : ''}`],
      ...(f.showResponse ? [['AGREED ACTION / MANAGEMENT RESPONSE', clean(f.response) || LINE]] : []),
    ];
    const lined = ['CONDITION', 'CAUSE', 'RISK'];
    body.push(table(rows.map(([k, v]) => row([cell(k, { bold: true, width: 28 }), lined.includes(k) || k === 'ACTION REQUIRED' ? multi(v) : cell(v, { bold: k === 'Finding Title' })]))));
    if (f.showEvidence && cu[`ev:${f.id}`]) {
      body.push(p('EVIDENCE SCHEDULE', { bold: true, after: 40 }));
      body.push(gridTable(cu[`ev:${f.id}`], true));
    } else if (f.showEvidence && f.evidence.length) {
      body.push(p('EVIDENCE SCHEDULE', { bold: true, after: 40 }));
      body.push(table([headRow(['Date', 'Item / Voucher Description', 'Amount (UGX)'], [18, 58, 24], 2),
        ...f.evidence.map((e) => row([cell(clean(e.date)), cell(clean(e.description)), cell(fmtUGX(e.amount), { right: true })])),
        row([cell(''), cell('TOTAL', { bold: true }), cell(fmtUGX(sum(f.evidence.map((e) => e.amount))), { right: true, bold: true })])]));
    }
    body.push(p('', { after: 120 }));
  });
  if (a.includeMatrix && fv.length) {
    body.push(h3('Management Response Matrix'));
    body.push(table([headRow(['Audit Observation', 'Risk / Implication', 'Recommendation', 'Agreed Action / Comment'], [25, 25, 25, 25]),
      ...fv.map((f) => row([cell(clean(f.title)), multi(f.risk), multi(f.action), cell(clean(f.response))]))]));
  }

  // Section 6
  body.push(h2('SECTION 6 — STATUTORY AND SDA COMPLIANCE CHECKLIST'));
  const compRows = [headRow(['Compliance Requirement', 'Compliant (Yes / No / NA)'], [78, 22])];
  const cg = [...COMPLIANCE_GROUPS, ...new Set(a.compliance.map((c) => c.group).filter((g) => !COMPLIANCE_GROUPS.includes(g)))];
  cg.forEach((g) => {
    const rs = a.compliance.filter((c) => c.group === g);
    if (!rs.length) return;
    compRows.push(row([cell(g, { bold: true, span: 2 })]));
    rs.forEach((c) => compRows.push(row([cell(clean(c.requirement)), cell(clean(c.status), { center: true })])));
  });
  body.push(cu.compliance ? gridTable(cu.compliance) : table(compRows));

  // Section 7
  body.push(h2('SECTION 7 — AUDITOR’S FORMAL OPINION AND SIGNATURES'));
  body.push(h3('7.1 Management Responsibility Statement'));
  body.push(p(MANAGEMENT_RESPONSIBILITY));
  body.push(h3('7.2 Auditor’s Opinion'));
  body.push(p(`Opinion: ${opinion ? opinion.label : LINE}`, { bold: true }));
  if (opinion) body.push(p(opinion.text));
  if ((a.opinion && a.opinion !== 'UNQUALIFIED') || clean(a.basisForOpinion)) body.push(new Paragraph({ children: [run('Basis for Opinion. ', { bold: true }), run(clean(a.basisForOpinion) || LINE)] }));
  body.push(h3('7.3 Signatures'));
  const sig = (role: string, name: string) => new TableCell({
    borders: { top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' } },
    width: { size: 33, type: WidthType.PERCENTAGE },
    children: [p(role, { bold: true }), p(''), p(`Name: ${val(name)}`), p(`Signature: ${LINE}`), p(`Date: ${LINE}`)],
  });
  body.push(table([row([sig('Prepared By — Auditor', m.preparedBy || m.leadAuditor), sig('Reviewed By — Conference Treasurer', m.confTreasurer), sig('Acknowledged By — Church Board Chairperson', m.chairperson)])]));
  body.push(p('The Church Board Chairperson undertakes to table this report at a Church Board meeting within 14 days of receipt and to implement the agreed actions within the stated timelines.', { italics: true }));

  // Section 8
  body.push(h2('SECTION 8 — REPORT DISTRIBUTION AND ACTION TRACKING LOG'));
  if (cu.distribution) body.push(gridTable(cu.distribution));
  else body.push(table([headRow(['Recipient', 'Role / Position', 'Date Issued', 'Mode', 'Signature / Ack.'], [22, 30, 16, 14, 18]),
    ...a.distribution.map((d) => row([cell(clean(d.recipient)), cell(clean(d.role)), cell(clean(d.date)), cell(clean(d.mode)), cell(clean(d.ack))]))]));
  body.push(p('“Moreover it is required in stewards, that a man be found faithful.” — 1 Corinthians 4:2', { center: true, italics: true }));
  body.push(p('This report and its working papers are retained for seven (7) years in line with ICPAU requirements.', { center: true, size: 18 }));

  const doc = new Document({
    creator: 'Audit Flow',
    title: `Internal Audit Report ${clean(m.churchName)}`,
    styles: { default: { document: { run: { font: FONT, color: BLACK, size: 21 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      children: body,
    }],
  });
  const blob = await Packer.toBlob(doc);
  return blob.arrayBuffer();
}
