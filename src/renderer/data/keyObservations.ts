// Section 2.3 Key Observations: the standard list, each with its own possible causes, risks and actions.

import type { Rating } from './library';

export interface KeyObsTemplate { title: string; causes: string[]; risks: string[]; actions: string[] }

export const KEY_OBSERVATIONS: KeyObsTemplate[] = [
  {
    title: 'No Financial Statement Prepared',
    causes: [
      'The Treasurer has not been trained to prepare financial statements.',
      'No reporting template or timetable has been set by the Church Board.',
      'Books of account are not up to date, so statements cannot be drawn up.',
      'The Church Board does not request financial reports.',
    ],
    risks: [
      'The Board and members cannot assess the church’s financial position.',
      'Errors and misuse of funds go undetected.',
      'Non-compliance with Church Manual and Conference reporting requirements.',
      'Poor decisions are made for lack of financial information.',
    ],
    actions: [
      'Prepare monthly income and expenditure statements and fund balances, and present them to the Church Board.',
      'Use the Conference reporting template and timetable.',
      'Conference Treasury to train the Treasurer in preparing financial statements.',
      'Prepare an annual financial report for the business meeting.',
    ],
  },
  {
    title: 'Irregular Banking of Finances',
    causes: [
      'No banking schedule has been set by the Church Board.',
      'The distance to the bank and banking costs discourage regular banking.',
      'The Treasurer keeps cash to meet church expenses.',
      'The Board does not follow up on banking.',
    ],
    risks: [
      'Theft or loss of cash held in custody.',
      'Spending from unbanked collections.',
      'Difficulty reconciling collections to bank deposits.',
      'Tithe is remitted late or understated.',
    ],
    actions: [
      'Bank all collections intact at least weekly, within 48 hours where possible.',
      'The Church Board to adopt and minute a banking schedule.',
      'Record every deposit in the cash book and file the deposit slips.',
      'The Board Chairperson to review banking every month.',
    ],
  },
  {
    title: 'Custody of Unbanked Cash Not Satisfactory',
    causes: [
      'No safe or lockable cash box is available at the church.',
      'Cash is kept by one person, often at home.',
      'No cash count is done at handover or at month end.',
      'No cash register is maintained.',
    ],
    risks: [
      'Loss, theft or misuse of cash without detection.',
      'Personal liability and suspicion against church officers.',
      'Collections that are never recorded.',
    ],
    actions: [
      'Provide a lockable cash box or safe, with keys limited to two officers.',
      'Count and record cash in the presence of two officers at every handover.',
      'Maintain a cash count register signed by both officers.',
      'Bank all unbanked cash immediately.',
    ],
  },
  {
    title: 'Supervision of Treasury Not Satisfactory',
    causes: [
      'The Church Board and Finance Committee do not review treasury records.',
      'Officers do not understand their oversight responsibilities.',
      'There is no schedule of internal reviews.',
    ],
    risks: [
      'Errors and irregularities go undetected for long periods.',
      'Weak accountability of treasury officers.',
      'The same audit findings are repeated year after year.',
    ],
    actions: [
      'The Board Chairperson or Finance Committee to review and sign the cash book monthly.',
      'Include a treasury report on every Church Board agenda.',
      'The Conference to train Board members on financial oversight.',
    ],
  },
  {
    title: 'Payment Vouchers Lack Supporting Documentation',
    causes: [
      'Receipts and invoices are not demanded before payment.',
      'Payments are made to suppliers who do not issue receipts.',
      'There is no checklist for approving vouchers.',
    ],
    risks: [
      'Payments for goods or services not received.',
      'Funds cannot be confirmed as used for approved purposes.',
      'Fraudulent or inflated claims are paid.',
    ],
    actions: [
      'Attach an invoice or receipt and evidence of approval to every voucher before payment.',
      'Reject payment requests that have no supporting documents.',
      'Obtain a signed acknowledgement where a supplier cannot issue a receipt.',
    ],
  },
  {
    title: 'Lack of Cheque Payment Vouchers',
    causes: [
      'No standard cheque payment voucher template or procedure is in use.',
      'Cheques are written directly from the cheque book without a voucher.',
      'Officers are not aware of the voucher requirement.',
    ],
    risks: [
      'Money leaves the account with no audit trail — increased risk of unauthorised or fraudulent cheque payments.',
      'Payments cannot be traced to their approvals.',
      'Bank reconciliations are difficult to prepare.',
    ],
    actions: [
      'Introduce a cheque voucher for every cheque issued, signed by the preparer and approver, and acknowledged by the payee.',
      'Use pre-numbered vouchers and file them in order.',
      'Record the cheque number on each voucher and in the cash book.',
    ],
  },
  {
    title: 'Bank Reconciliation Not Prepared Timely',
    causes: [
      'The Treasurer has not been trained in bank reconciliation.',
      'Bank statements are not collected every month.',
      'The cash book is not kept up to date.',
    ],
    risks: [
      'Errors, omissions and fraud in banking go undetected.',
      'Unpresented cheques and bank charges are not identified.',
      'Cash balances are misstated.',
    ],
    actions: [
      'Prepare a bank reconciliation within 10 days of each month end.',
      'Collect bank statements every month.',
      'The Board Chairperson to review and sign each reconciliation.',
    ],
  },
  {
    title: 'No Budget Prepared',
    causes: [
      'The Finance Committee is not functional.',
      'Budgeting is not on the Church Board’s calendar.',
      'Officers lack budgeting skills.',
    ],
    risks: [
      'Spending is not aligned with church priorities.',
      'There is no basis for controlling expenditure.',
      'Over-spending and cash shortages.',
    ],
    actions: [
      'Prepare an annual budget and approve it at a business meeting.',
      'Use the Conference budget template.',
      'Train the Finance Committee in budgeting.',
    ],
  },
  {
    title: 'No Budget Management',
    causes: [
      'The approved budget is not used when approving payments.',
      'Actual spending is not compared to the budget.',
      'No budget variance reports are prepared.',
    ],
    risks: [
      'Spending goes beyond approved amounts.',
      'Funds are used for unapproved purposes.',
      'Planned projects are not achieved.',
    ],
    actions: [
      'Check every payment against the approved budget line.',
      'Prepare quarterly budget-versus-actual reports for the Church Board.',
      'Obtain Board approval for any spending above budget.',
    ],
  },
  {
    title: 'No Ledger Books Prepared During the Period',
    causes: [
      'The Treasurer records transactions only in a cash book.',
      'The Treasurer lacks bookkeeping training.',
      'Ledger books have not been provided.',
    ],
    risks: [
      'Fund balances cannot be determined.',
      'Trust funds may be misapplied.',
      'Financial statements cannot be prepared accurately.',
    ],
    actions: [
      'Maintain fund ledgers for tithe, offerings, local funds and projects.',
      'Post every transaction monthly and agree the totals to the cash book.',
      'The Conference to provide ledger books and training.',
    ],
  },
  {
    title: 'Filing System Needs to Be Improved',
    causes: [
      'No designated files or cabinet are available for records.',
      'Documents are kept loose.',
      'There is no filing procedure.',
    ],
    risks: [
      'Loss of financial records.',
      'A weak audit trail.',
      'Delays in audits and reporting.',
    ],
    actions: [
      'Open box files by month and category.',
      'Keep files in a lockable cabinet.',
      'File vouchers, deposit slips and receipts in date order.',
    ],
  },
  {
    title: 'Absence of Finance Committee',
    causes: [
      'The Church Board has not appointed a Finance Committee as required by the Church Manual.',
      'Members are not aware of the committee’s role.',
    ],
    risks: [
      'Financial decisions are made without review.',
      'Increased risk of misuse of funds.',
      'No budget preparation or monitoring.',
    ],
    actions: [
      'Appoint a Finance Committee at the next Church Board meeting.',
      'Minute the committee’s terms of reference.',
      'The committee to meet at least once a month.',
    ],
  },
  {
    title: 'Timely Reporting to Stakeholders Not Sufficient',
    causes: [
      'The Church Board does not schedule financial reporting to members.',
      'Reports are not prepared on time.',
      'There is no reporting calendar.',
    ],
    risks: [
      'Loss of member confidence and reduced giving.',
      'Members cannot hold officers accountable.',
      'Conference reporting deadlines are missed.',
    ],
    actions: [
      'Present financial reports at each quarterly business meeting.',
      'Submit monthly reports to the Conference by the set deadline.',
      'Adopt an annual reporting calendar.',
    ],
  },
];

export const findKeyObs = (title: string) => KEY_OBSERVATIONS.find((k) => k.title.toLowerCase() === title.trim().toLowerCase());

/** The extra Section 5 detail for each standard key observation. */
export const KEY_DETAILS: Record<string, { area: string; rating: Rating; owner: string }> = {
  'No Financial Statement Prepared': { area: 'Books of Account & Record Keeping', rating: 'MODERATE', owner: 'Church Treasurer' },
  'Irregular Banking of Finances': { area: 'Bank & Cash Management', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Custody of Unbanked Cash Not Satisfactory': { area: 'Cash & Collections Management', rating: 'CRITICAL', owner: 'Church Treasurer' },
  'Supervision of Treasury Not Satisfactory': { area: 'Governance & Oversight', rating: 'SIGNIFICANT', owner: 'Board Chairperson' },
  'Payment Vouchers Lack Supporting Documentation': { area: 'Expenditure & Payment Processing', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Lack of Cheque Payment Vouchers': { area: 'Expenditure & Payment Processing', rating: 'MODERATE', owner: 'Church Treasurer' },
  'Bank Reconciliation Not Prepared Timely': { area: 'Bank & Cash Management', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'No Budget Prepared': { area: 'Budgeting & Planning', rating: 'MODERATE', owner: 'Finance Committee' },
  'No Budget Management': { area: 'Budgeting & Planning', rating: 'MODERATE', owner: 'Finance Committee' },
  'No Ledger Books Prepared During the Period': { area: 'Books of Account & Record Keeping', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Filing System Needs to Be Improved': { area: 'Books of Account & Record Keeping', rating: 'MINOR', owner: 'Church Clerk' },
  'Absence of Finance Committee': { area: 'Governance & Oversight', rating: 'MODERATE', owner: 'Board Chairperson' },
  'Timely Reporting to Stakeholders Not Sufficient': { area: 'Governance & Member Accountability', rating: 'MODERATE', owner: 'Church Treasurer' },
};
