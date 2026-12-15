// Sample audit: Kaleerwe SDA Church (illustrative figures for demonstration and training).
// Issues are entered in 2.3; Section 5 adds detail to some of them.
import { blankAudit, patchFinding, type Audit, type KeyObservation } from '../model';
import { KEY_OBSERVATIONS } from './keyObservations';
import { uid } from '../model';

export function sampleAudit(): Audit {
  let a = blankAudit();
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

  // cd: condition picks (numbers) and/or typed conditions (text).
  const ko = (title: string, cd: (number | string)[], c: number[], r: number[], ac: number[]): KeyObservation => {
    const t = KEY_OBSERVATIONS.find((k) => k.title === title)!;
    return { id: uid(), title, condition: '', conditions: cd.map((x) => (typeof x === 'number' ? t.conditions[x] : x)), causes: c.map((i) => t.causes[i]), risks: r.map((i) => t.risks[i]), actions: ac.map((i) => t.actions[i]) };
  };
  const k1 = ko('Irregular Banking of Finances', [1, 2], [0, 2], [0, 1], [0, 1]);
  const k2 = ko('Bank Reconciliation Not Prepared Timely', [0], [0, 1], [0, 2], [0, 2, 3]);
  const k3 = ko('Payment Vouchers Lack Supporting Documentation', ['Eleven of thirty payment vouchers tested had no receipt or invoice attached.', 1], [0, 3], [0, 1], [0, 3]);
  const k4 = ko('Lack of Cheque Payment Vouchers', [0], [0], [0], [0, 2]);
  const k5 = ko('No Budget Prepared', [0], [0], [0, 2], [0, 1]);
  const k6 = ko('Filing System Needs to Be Improved', [0, 1], [0, 1], [0, 1], [0, 1]);
  const k7 = ko('Church Board Minutes Not Available', [0], [0], [0], [0]);
  const k8 = ko('No Asset Register', [0], [0], [0], [0]);
  a.keyObservations = [k7, k5, k1, k2, k3, k4, k6, k8];

  // Extra Section 5 detail on the first finding.
  a = patchFinding(a, k1.id, {
    condition: 'Collections were banked on average every three weeks. On two occasions offerings totalling UGX 570,000 were used to pay expenses before banking (see evidence schedule).',
    repeated: true, showEvidence: true,
    evidence: [
      { date: '14/03/2025', description: 'Fuel for evangelism vehicle paid from offering', amount: 150000 },
      { date: '02/06/2025', description: 'Roof repairs paid from offering', amount: 420000 },
    ],
    showResponse: true,
    response: 'Agreed. The Board resolved on 12/10/2025 that all collections will be banked intact every week.',
    amount: 570000, amountLabel: 'Funds spent before banking',
  });
  a.trustTables = [
    { id: 'tt2025', year: '2025', rows: [
      { fund: 'Tithe', collections: 9870000, remittances: 9100000 },
      { fund: 'Combined Offerings 50%', collections: 1260000, remittances: 1150000 },
    ] },
    { id: 'tt2024', year: '2024', rows: [
      { fund: 'Tithe', collections: 18450000, remittances: 16900000 },
      { fund: 'Camp Meeting Offering', collections: 1240000, remittances: 800000 },
      { fund: 'Combined Offerings 50%', collections: 2310000, remittances: 2100000 },
      { fund: '13th Sabbath', collections: 385000, remittances: 0 },
    ] },
  ];
  a.clarification = { ...a.clarification!, totalCollections: 6420000, trustRemitted: 4380000, notDeclared: 450000, notBanked: 300000 };
  a = patchFinding(a, k2.id, { repeated: true });
  a.includeMatrix = true;
  return a;
}
