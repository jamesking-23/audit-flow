// CUC standard audit library: audit areas, risk ratings, and the 15 standard church observations
// with their pre-written cause, risk and corrective action.

export const AUDIT_AREAS = [
  'Cash & Collections Management',
  'Expenditure & Payment Processing',
  'Bank & Cash Management',
  'Budgeting & Planning',
  'Books of Account & Record Keeping',
  'Governance & Oversight',
  'Governance & Member Accountability',
  'Payroll & Statutory Obligations',
  'Assets & Compliance',
] as const;

export type Rating = 'CRITICAL' | 'SIGNIFICANT' | 'MODERATE' | 'MINOR';

export const RATINGS: { id: Rating; label: string; short: string; within: string; definition: string }[] = [
  { id: 'CRITICAL', label: 'CRITICAL', short: 'Critical', within: 'Immediate — within 7 days', definition: 'Immediate financial loss, fraud risk or regulatory breach' },
  { id: 'SIGNIFICANT', label: 'SIGNIFICANT', short: 'Significant', within: '30 days', definition: 'Material control weakness with high financial impact' },
  { id: 'MODERATE', label: 'MODERATE', short: 'Moderate', within: '90 days', definition: 'Control gap with moderate financial or compliance risk' },
  { id: 'MINOR', label: 'MINOR / ADVISORY', short: 'Minor / Advisory', within: 'Next audit cycle / 6 months', definition: 'Good-practice improvement; low risk' },
];

export const DUE_BY_RATING: Record<Rating, string> = {
  CRITICAL: '7 days',
  SIGNIFICANT: '30 days',
  MODERATE: '90 days',
  MINOR: 'Next audit cycle',
};

export interface Observation {
  title: string;
  area: string;
  rating: Rating;
  cause: string;
  risk: string;
  action: string;
  owner: string;
}

export const OBSERVATIONS: Observation[] = [
  {
    title: 'Spending of Money Directly Out of Collections',
    area: 'Cash & Collections Management', rating: 'CRITICAL',
    cause: 'Offerings and tithe are used to meet church expenses before being banked, for convenience and because no petty cash system is in place.',
    risk: 'Misappropriation of church funds, understatement of income in the books and failure to remit the correct tithe to the Conference.',
    action: 'Bank all collections intact within 48 hours of each Sabbath. Pay expenses only by approved payment voucher from the bank account or an authorised petty cash float.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Banking of Funds Not Regular',
    area: 'Bank & Cash Management', rating: 'SIGNIFICANT',
    cause: 'The Church Board has not set a banking schedule and the Treasurer holds cash for long periods.',
    risk: 'Theft or loss of cash held in custody, and difficulty reconciling collections to bank deposits.',
    action: 'The Church Board to adopt a weekly banking schedule; the Treasurer to bank all collections at least weekly and file deposit slips.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Loose Filing of Bank Slips',
    area: 'Books of Account & Record Keeping', rating: 'MINOR',
    cause: 'No dedicated file or register is kept for bank deposit slips.',
    risk: 'Loss of evidence of banking, making it difficult to confirm that all collections were deposited.',
    action: 'Keep deposit slips in a dedicated file in date order and record each deposit in the cash book.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Supervision of Treasury Not Done',
    area: 'Governance & Oversight', rating: 'SIGNIFICANT',
    cause: 'The Church Board and Finance Committee do not review the Treasurer’s work or records.',
    risk: 'Errors and irregularities in treasury records go undetected for long periods.',
    action: 'The Board Chairperson or Finance Committee to review treasury records monthly and sign the cash book as evidence of review.',
    owner: 'Board Chairperson',
  },
  {
    title: 'Payment Vouchers Lacked Supporting Back-Up Documentation',
    area: 'Expenditure & Payment Processing', rating: 'SIGNIFICANT',
    cause: 'Receipts, invoices and approvals are not demanded before payments are made.',
    risk: 'Payments for goods or services not received, and inability to confirm that funds were used for approved purposes.',
    action: 'Attach an invoice or receipt and evidence of approval to every payment voucher before payment is made.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Lack of Cheque Payment Vouchers',
    area: 'Expenditure & Payment Processing', rating: 'MODERATE',
    cause: 'Payments are made without preparing payment vouchers.',
    risk: 'Unauthorised payments and a weak audit trail for church expenditure.',
    action: 'Prepare a pre-numbered payment voucher, approved by two authorised officers, for every payment.',
    owner: 'Church Treasurer',
  },
  {
    title: 'No Bank Reconciliation Statements Prepared',
    area: 'Bank & Cash Management', rating: 'SIGNIFICANT',
    cause: 'The Treasurer has not been trained to prepare bank reconciliations.',
    risk: 'Errors, omissions and fraud in banking go undetected.',
    action: 'Prepare a bank reconciliation every month, reviewed and signed by the Board Chairperson.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Shared Bank Account Between Two Churches',
    area: 'Bank & Cash Management', rating: 'SIGNIFICANT',
    cause: 'Separate bank accounts have not been opened for each congregation, reflecting weak oversight of banking arrangements at the local church level.',
    risk: 'Difficulty attributing funds and balances to the correct congregation; one church’s funds may be used to meet the other’s obligations without authority.',
    action: 'Open and operate a separate bank account for each congregation and agree the split of the current balance in writing.',
    owner: 'Conference Treasurer',
  },
  {
    title: 'No Budgets Prepared',
    area: 'Budgeting & Planning', rating: 'MODERATE',
    cause: 'The Finance Committee is not functional and budgeting is not on the Board’s calendar.',
    risk: 'Spending not aligned with church priorities and no basis for controlling expenditure.',
    action: 'Prepare an annual budget, approve it at a business meeting and compare actual spending to it quarterly.',
    owner: 'Finance Committee',
  },
  {
    title: 'No Ledger Books Prepared',
    area: 'Books of Account & Record Keeping', rating: 'SIGNIFICANT',
    cause: 'The Treasurer records transactions only in a cash book, without posting to ledgers.',
    risk: 'Balances for each fund cannot be determined, and trust funds may be misapplied.',
    action: 'Maintain fund ledgers (tithe, offerings, local funds and projects) and post every transaction monthly.',
    owner: 'Church Treasurer',
  },
  {
    title: 'No Financial Statements Prepared',
    area: 'Books of Account & Record Keeping', rating: 'MODERATE',
    cause: 'Financial reporting is not required by the Board and the Treasurer lacks a reporting template.',
    risk: 'Members and the Board cannot assess the church’s financial position or performance.',
    action: 'Prepare monthly financial statements and an annual report using the Conference template, and present them to the Board.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Need to Improve Filing System',
    area: 'Books of Account & Record Keeping', rating: 'MINOR',
    cause: 'No designated files or cabinet are available for financial records.',
    risk: 'Loss of records and a weak audit trail.',
    action: 'Open box files by month and category and keep them in a lockable cabinet.',
    owner: 'Church Clerk',
  },
  {
    title: 'No Finance Committee in Place',
    area: 'Governance & Oversight', rating: 'MODERATE',
    cause: 'The Church Board has not appointed a Finance Committee as required by the Church Manual.',
    risk: 'Financial decisions are made without review, increasing the risk of misuse of funds.',
    action: 'Appoint a Finance Committee at the next Board meeting and minute its terms of reference.',
    owner: 'Board Chairperson',
  },
  {
    title: 'Custody of Unbanked Cash Not Ascertained',
    area: 'Cash & Collections Management', rating: 'CRITICAL',
    cause: 'No cash count is performed at handover or month end, and no cash register is kept.',
    risk: 'Loss or misuse of unbanked cash without detection.',
    action: 'Count and record all unbanked cash immediately in the presence of two officers, then bank it and maintain a cash count register.',
    owner: 'Church Treasurer',
  },
  {
    title: 'Performance Reports Not Given to Members',
    area: 'Governance & Member Accountability', rating: 'MODERATE',
    cause: 'The Board does not schedule financial reporting to members.',
    risk: 'Loss of member confidence and reduced giving; members cannot hold officers accountable.',
    action: 'Present a financial report to members at each quarterly business meeting.',
    owner: 'Church Treasurer',
  },
];

// Standard causes / risks / actions, coded C1.., R1.., A1.. for the dropdowns.
export const CAUSES = OBSERVATIONS.map((o, i) => ({ code: `C${i + 1}`, text: o.cause }));
export const RISKS = OBSERVATIONS.map((o, i) => ({ code: `R${i + 1}`, text: o.risk }));
export const ACTIONS = OBSERVATIONS.map((o, i) => ({ code: `A${i + 1}`, text: o.action, owner: o.owner }));

export const STANDARDS = [
  'International Standards for the Professional Practice of Internal Auditing, as adopted by ICPAU',
  'Seventh-day Adventist Church Auditing Manual and Accounting Manual',
  'General Conference Working Policy, Sections B and BA',
  'Uganda Union Mission Manual and Working Policy',
  'Uganda Non-Governmental Organisations Act, 2016',
  'Income Tax Act, Cap. 340',
  'National Social Security Fund Act, Cap. 222',
  'Central Uganda Conference Constitution and Bylaws',
];

export const CONTROL_GROUPS = [
  'Cash & Collections',
  'Banking & Reconciliation',
  'Expenditure & Authorisation',
  'Payroll & Statutory Obligations',
  'Records & Documentation',
  'Governance & Board Oversight',
  'Compliance',
];

export const DEFAULT_CONTROLS: { group: string; activity: string }[] = [
  { group: 'Cash & Collections', activity: 'Collections counted by at least two persons' },
  { group: 'Cash & Collections', activity: 'Receipts issued for all tithe and offerings' },
  { group: 'Cash & Collections', activity: 'Collections banked intact' },
  { group: 'Banking & Reconciliation', activity: 'Monthly bank reconciliations prepared and reviewed' },
  { group: 'Banking & Reconciliation', activity: 'Two signatories required on the bank account' },
  { group: 'Expenditure & Authorisation', activity: 'Payment vouchers prepared and approved' },
  { group: 'Expenditure & Authorisation', activity: 'Supporting documents attached to payments' },
  { group: 'Payroll & Statutory Obligations', activity: 'PAYE and NSSF deducted and remitted' },
  { group: 'Records & Documentation', activity: 'Cash book and ledgers up to date' },
  { group: 'Records & Documentation', activity: 'Financial records filed and secured' },
  { group: 'Governance & Board Oversight', activity: 'Finance Committee functional' },
  { group: 'Governance & Board Oversight', activity: 'Financial reports presented to the Board monthly' },
  { group: 'Compliance', activity: 'Tithe remitted to the Conference within 30 days' },
];

export const COMPLIANCE_GROUPS = [
  'Registration & Legal',
  'Tithe & Remittance',
  'Payroll & Statutory Deductions',
  'Financial Reporting',
  'Governance',
];

export const DEFAULT_COMPLIANCE: { group: string; requirement: string }[] = [
  { group: 'Registration & Legal', requirement: 'Church property registered in the name of the Conference' },
  { group: 'Registration & Legal', requirement: 'NGO Bureau registration and annual returns up to date' },
  { group: 'Tithe & Remittance', requirement: 'Tithe remitted in full to the Conference' },
  { group: 'Tithe & Remittance', requirement: 'Tithe remitted within 30 days of month end (GC Working Policy)' },
  { group: 'Payroll & Statutory Deductions', requirement: 'PAYE deducted and remitted to URA' },
  { group: 'Payroll & Statutory Deductions', requirement: 'NSSF contributions remitted' },
  { group: 'Financial Reporting', requirement: 'Monthly financial statements prepared' },
  { group: 'Financial Reporting', requirement: 'Annual financial report presented to members' },
  { group: 'Governance', requirement: 'Finance Committee appointed and meeting' },
  { group: 'Governance', requirement: 'Board minutes record review of finances' },
];

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const MANAGEMENT_RESPONSIBILITY =
  'The Church Board and Treasurer are responsible for keeping proper books of account, safeguarding church assets, and maintaining internal controls that ensure church funds are received, recorded, banked and used in line with the Church Manual, General Conference Working Policy, the Central Uganda Conference Bylaws and the laws of Uganda.';

export const OPINIONS = [
  { id: 'UNQUALIFIED', label: 'UNQUALIFIED (Clean)', text: 'In our opinion, the books of account and financial records of the church present fairly, in all material respects, its financial transactions for the period, and the church complied with the policies and requirements listed in Section 1.1.' },
  { id: 'QUALIFIED', label: 'QUALIFIED', text: 'In our opinion, except for the effects of the matters described in the Basis for Opinion, the books of account and financial records of the church present fairly, in all material respects, its financial transactions for the period.' },
  { id: 'ADVERSE', label: 'ADVERSE', text: 'In our opinion, because of the significance of the matters described in the Basis for Opinion, the books of account and financial records of the church do not present fairly its financial transactions for the period.' },
  { id: 'DISCLAIMER', label: 'DISCLAIMER', text: 'Because of the significance of the matters described in the Basis for Opinion, we were unable to obtain sufficient appropriate audit evidence to form an opinion on the books of account and financial records of the church.' },
] as const;
