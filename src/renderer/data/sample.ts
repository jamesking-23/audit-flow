// Sample audit: Kaleerwe SDA Church (illustrative figures for demonstration and training).
import { blankAudit, newFinding, type Audit } from '../model';
import { OBSERVATIONS } from './library';
import { KEY_OBSERVATIONS } from './keyObservations';
import { uid } from '../model';

const obs = (title: string) => OBSERVATIONS.find((o) => o.title === title)!;

export function sampleAudit(): Audit {
  const a = blankAudit();
  a.meta = {
    ...a.meta,
    churchName: 'Kaleerwe SDA Church', address: 'Kaleerwe, Kampala', district: 'Kawempe District',
    treasurer: 'Church Treasurer', chairperson: 'Board Chairperson',
    periodFrom: '01/01/2025', periodTo: '31/12/2025', fieldVisit: '02/06/2026 – 05/06/2026',
    refNo: 'CUC-IA-2025-014', reportDate: '12/06/2026',
  };
  a.opinion = 'QUALIFIED';
  a.basisForOpinion = 'Collections were spent before banking and several payments lacked supporting documents, so we could not confirm that all income was recorded and all payments were for church purposes.';
  a.income = [
    { category: 'Tithe', amount: 18450000 },
    { category: 'Combined Offerings', amount: 6230000 },
    { category: 'Local Church Budget', amount: 4100000 },
    { category: 'Thanksgiving', amount: 1275000 },
    { category: 'Building Fund', amount: 3900000 },
  ];
  a.expenditure = [
    { category: 'Tithe Remitted to Conference', amount: 16840000 },
    { category: 'Pastoral Support', amount: 2400000 },
    { category: 'Utilities', amount: 1180000 },
    { category: 'Repairs & Maintenance', amount: 2650000 },
    { category: 'Evangelism', amount: 3300000 },
    { category: 'Stationery', amount: 420000 },
  ];
  const col = [1420000, 1385000, 1610000, 1502000, 1488000, 1530000, 1561000, 1474000, 1603000, 1550000, 1497000, 1830000];
  const rem = [1420000, 1385000, 1200000, 1502000, 1488000, 1530000, 1561000, 1474000, 1603000, 1550000, 1497000, 630000];
  a.tithe = a.tithe.map((t, i) => ({ ...t, collected: col[i], remitted: rem[i] }));
  const ratings = ['U', 'NI', 'U', 'U', 'S', 'NI', 'U', 'NA', 'NI', 'NI', 'U', 'NI', 'NI'];
  const risk = ['High', 'Medium', 'High', 'High', 'Low', 'Medium', 'High', '', 'Medium', 'Low', 'Medium', 'Medium', 'Medium'];
  a.controls = a.controls.map((c, i) => ({ ...c, rating: ratings[i] ?? '', risk: risk[i] ?? '' }));
  const comp = ['Yes', 'No', 'No', 'No', 'NA', 'NA', 'No', 'No', 'No', 'Yes'];
  a.compliance = a.compliance.map((c, i) => ({ ...c, status: comp[i] ?? '' }));

  const f1 = newFinding(obs('Spending of Money Directly Out of Collections'));
  f1.condition = 'On two occasions offerings totalling UGX 570,000 were used to pay expenses before banking.';
  f1.repeated = true;
  f1.showEvidence = true;
  f1.evidence = [
    { date: '14/03/2025', description: 'Fuel for evangelism vehicle paid from offering', amount: 150000 },
    { date: '02/06/2025', description: 'Roof repairs paid from offering', amount: 420000 },
  ];
  f1.showResponse = true;
  f1.response = 'Agreed. The Board resolved on 12/10/2025 that all collections will be banked intact.';
  const f2 = newFinding(obs('Banking of Funds Not Regular'));
  f2.condition = 'Collections were banked on average every three weeks during the period.';
  f2.repeated = true;
  const f3 = newFinding(obs('No Bank Reconciliation Statements Prepared'));
  f3.condition = 'No bank reconciliation was prepared for any month in 2025.';
  const f4 = newFinding(obs('Payment Vouchers Lacked Supporting Back-Up Documentation'));
  f4.condition = 'Eleven of thirty payment vouchers tested had no receipt or invoice attached.';
  const f5 = newFinding(obs('No Budgets Prepared'));
  f5.condition = 'No budget was prepared or approved for 2025.';
  const f6 = newFinding(obs('Need to Improve Filing System'));
  f6.condition = 'Vouchers, bank slips and receipts books are kept loose in a carton.';
  a.findings = [f1, f2, f3, f4, f5, f6];
  const ko = (title: string, condition: string, c: number[], r: number[], ac: number[]) => {
    const t = KEY_OBSERVATIONS.find((k) => k.title === title)!;
    return { id: uid(), title, condition, causes: c.map((i) => t.causes[i]), risks: r.map((i) => t.risks[i]), actions: ac.map((i) => t.actions[i]) };
  };
  a.keyObservations = [
    ko('Irregular Banking of Finances', 'Collections were banked on average every three weeks, and UGX 570,000 was spent before banking.', [0, 2], [0, 1], [0, 1]),
    ko('Bank Reconciliation Not Prepared Timely', 'No bank reconciliation was prepared for any month in 2025.', [0], [0, 2], [0, 2]),
    ko('No Budget Prepared', 'No budget was prepared or approved for 2025.', [0], [0, 1], [0]),
    ko('Lack of Cheque Payment Vouchers', 'Cheque payments were made without a voucher recording who authorised the payment, why, and who received it.', [0], [0], [0]),
  ];
  a.includeMatrix = true;
  return a;
}
