// Section 2.3 key observations library.
// Each issue has its own conditions, causes, risks and actions. Every option is a pair:
//   [short phrase shown in the 2.3 drop-down, detailed wording written into Section 5].
import type { Rating } from './library';
import { MORE_LIBRARY } from './keyObservationsMore';
export { CATEGORIES, categoryOf } from './keyObservationsMore';

type Pair = [string, string];
interface Entry { title: string; conditions: Pair[]; causes: Pair[]; risks: Pair[]; actions: Pair[] }

const BASE: Entry[] = [
  {
    title: 'No Financial Statement Prepared',
    conditions: [
      ['No financial statements were prepared during the period.', 'No income and expenditure statements, fund balance statements or balance sheets were prepared at any point during the audit period, so the church’s financial results were never summarised for the Church Board or members.'],
      ['Financial statements were prepared for only some months.', 'Financial statements were produced for only part of the audit period; the remaining months have no statement of income, expenditure or fund balances.'],
      ['Financial statements were not presented to the Church Board.', 'Although the Treasurer compiled some figures, they were not tabled before the Church Board, and the Board minutes show no review or approval of any financial statement.'],
      ['No annual financial report was presented at the business meeting.', 'The church did not present an annual financial report at the business meeting, so members received no account of how church funds were received and used during the year.'],
      ['Statements prepared did not agree with the cash book.', 'The figures in the statements that were prepared did not agree with the cash book and bank records, and no reconciliation explaining the differences was available.'],
    ],
    causes: [
      ['The Treasurer has not been trained to prepare financial statements.', 'The Church Treasurer has not received Conference training on preparing income and expenditure statements and fund balance reports, and is not familiar with the required format.'],
      ['No reporting template or timetable has been set by the Church Board.', 'The Church Board has not adopted a reporting template or set dates by which monthly and annual statements must be submitted, so preparation is left to the Treasurer’s discretion.'],
      ['Books of account are not up to date, so statements cannot be drawn up.', 'The cash book and fund ledgers were not posted regularly, so the totals needed to draw up statements were not available when reports were due.'],
      ['The Church Board does not request financial reports.', 'The Church Board does not ask for financial statements at its meetings, so there is no demand or follow-up that would prompt the Treasurer to prepare them.'],
      ['There is no fixed reporting calendar.', 'No calendar shows when monthly, quarterly and annual reports are due, so reporting has not become a routine part of treasury work.'],
    ],
    risks: [
      ['The Board and members cannot assess the church’s financial position.', 'Without regular financial statements, the Church Board and members cannot tell whether the church is operating at a surplus or a deficit, or how much is held in each fund, which undermines sound decision-making.'],
      ['Errors and misuse of funds go undetected.', 'In the absence of periodic reporting and review, errors, omissions and possible misuse of church funds may continue for long periods without being detected by the Board or the Conference.'],
      ['Non-compliance with Church Manual and Conference reporting requirements.', 'The Church Manual and Conference policy require regular financial reporting to the Board and members; failing to report exposes the church to non-compliance and weakens accountability to the Conference.'],
      ['Poor decisions are made for lack of financial information.', 'Decisions on spending, projects and budgets are made without reliable financial information, which may lead the church into commitments it cannot afford.'],
      ['Restricted fund balances cannot be confirmed.', 'Balances held for specific purposes, such as the building fund or project collections, cannot be confirmed, increasing the risk that restricted funds are used for other purposes.'],
    ],
    actions: [
      ['Prepare monthly income and expenditure statements and fund balances, and present them to the Church Board.', 'The Church Treasurer should prepare a monthly statement of income, expenditure and fund balances and present it to the Church Board at every regular meeting.'],
      ['Use the Conference reporting template and timetable.', 'The Treasurer should use the Conference’s standard reporting template and follow the Conference timetable for monthly and annual financial returns.'],
      ['Conference Treasury to train the Treasurer in preparing financial statements.', 'The Conference Treasury Department should arrange training for the Church Treasurer on preparing financial statements and fund balance reports.'],
      ['Prepare an annual financial report for the business meeting.', 'An annual financial report covering all church funds should be prepared and presented to members at the year-end business meeting.'],
      ['The Board to review and minute approval of each statement.', 'The Church Board should review each statement presented, query unusual items and record its approval in the Board minutes.'],
    ],
  },
  {
    title: 'Irregular Banking of Finances',
    conditions: [
      ['Collections were not banked regularly.', 'Tithe and offerings collected during the period were not banked regularly; deposits were made at irregular intervals, often several weeks after the collections were received.'],
      ['Collections were kept for weeks before banking.', 'Bank deposit dates show that collections were held by church officers for two weeks or more before being taken to the bank.'],
      ['Some collections were spent before banking.', 'Part of the collections received was used to meet church expenses before the balance was banked, so the amounts deposited were lower than the amounts collected.'],
      ['Deposits did not match the amounts collected.', 'The totals recorded on collection sheets and in receipt books did not agree with the amounts deposited at the bank for the same periods.'],
      ['Several collections were combined into one deposit.', 'Collections from several Sabbaths were combined into single deposits, so individual collections could not be traced to their bank deposits.'],
    ],
    causes: [
      ['No banking schedule has been set by the Church Board.', 'The Church Board has not adopted a written banking schedule, so there is no rule requiring collections to be banked within a set number of days.'],
      ['The distance to the bank and banking costs discourage regular banking.', 'The nearest bank branch is some distance from the church, and the transport costs and time involved discourage officers from banking every week.'],
      ['The Treasurer keeps cash to meet church expenses.', 'The Treasurer retains part of the collections in cash to meet day-to-day expenses, instead of operating an approved petty cash float replenished from the bank.'],
      ['The Board does not follow up on banking.', 'The Church Board does not review deposit slips or compare banking with collections, so delays in banking are not noticed or corrected.'],
      ['No agent or mobile banking arrangement is in place.', 'The church has not explored bank agent or mobile banking services that would allow collections to be deposited closer to the church and more often.'],
    ],
    risks: [
      ['Theft or loss of cash held in custody.', 'Holding cash for long periods outside the bank exposes church funds to theft, loss or misplacement, with little chance of recovery.'],
      ['Spending from unbanked collections.', 'When collections are not banked promptly, cash is easily used to meet expenses before banking, bypassing the approved payment process and weakening control over spending.'],
      ['Difficulty reconciling collections to bank deposits.', 'Irregular and combined deposits make it difficult to match each collection to a bank deposit, so shortages cannot be identified or explained.'],
      ['Tithe is remitted late or understated.', 'Tithe held in cash may be remitted to the Conference late or in amounts lower than collected, contrary to GC Working Policy.'],
      ['Suspicion against officers handling cash.', 'Officers who keep church cash for long periods are exposed to suspicion and disputes, which can damage trust within the congregation.'],
    ],
    actions: [
      ['Bank all collections intact at least weekly, within 48 hours where possible.', 'All tithe and offerings should be banked intact, without any deductions, at least once a week and preferably within 48 hours of each Sabbath.'],
      ['The Church Board to adopt and minute a banking schedule.', 'The Church Board should adopt a written banking schedule, record it in the Board minutes and assign responsibility for banking to named officers.'],
      ['Record every deposit in the cash book and file the deposit slips.', 'Every deposit should be recorded in the cash book against the collection it relates to, and the deposit slip filed in date order as evidence.'],
      ['The Board Chairperson to review banking every month.', 'The Board Chairperson should compare collection records with bank deposits every month and sign to confirm the review.'],
      ['Use bank agent or mobile banking to deposit closer to the church.', 'The church should consider bank agent or mobile banking services to make weekly deposits practical where the bank branch is far away.'],
    ],
  },
  {
    title: 'Custody of Unbanked Cash Not Satisfactory',
    conditions: [
      ['Unbanked cash was kept at an officer’s home.', 'Collections awaiting banking were kept at the home of a church officer rather than in secure storage at the church.'],
      ['No cash count was available for unbanked cash.', 'No record of the amount of unbanked cash held at any date was available, and no cash count had been carried out.'],
      ['Cash held could not be agreed to records.', 'The cash produced for audit did not agree with the balance expected from the collection and payment records, and the difference could not be explained.'],
      ['One person handled cash alone.', 'A single officer counted, kept and banked collections without another officer present at any stage.'],
      ['Cash was kept in an unlocked place.', 'Cash was stored in an unlocked drawer or bag at the church, where persons other than the responsible officers could reach it.'],
    ],
    causes: [
      ['No safe or lockable cash box is available at the church.', 'The church does not have a safe or lockable cash box in which collections can be stored securely until they are banked.'],
      ['Cash is kept by one person, often at home.', 'Responsibility for unbanked cash rests with one officer, who keeps it at home because there is no secure place at the church.'],
      ['No cash count is done at handover or at month end.', 'Cash is not counted and recorded when it passes from one officer to another or at the end of each month, so balances are never confirmed.'],
      ['No cash register is maintained.', 'The church does not keep a cash register showing cash received, cash banked and cash on hand, signed by the officers involved.'],
      ['Counting and keeping cash are done by the same person.', 'The same person counts, records and keeps the cash, so there is no independent check on the amounts held.'],
    ],
    risks: [
      ['Loss, theft or misuse of cash without detection.', 'Without secure storage and regular counts, cash can be lost, stolen or used for unauthorised purposes without the loss being detected.'],
      ['Personal liability and suspicion against church officers.', 'Officers who keep church cash alone carry personal liability for any shortage and are exposed to suspicion even where no wrongdoing has occurred.'],
      ['Collections that are never recorded.', 'Where cash is not counted and recorded promptly, part of the collections may never be entered in the books.'],
      ['Shortages cannot be explained.', 'Without counts and registers, any difference between expected and actual cash cannot be traced to a date, person or cause.'],
      ['Members lose confidence in the handling of offerings.', 'Weak custody of offerings can reduce members’ confidence that their giving is safeguarded, which may affect future giving.'],
    ],
    actions: [
      ['Provide a lockable cash box or safe, with keys limited to two officers.', 'The church should provide a lockable cash box or safe at the church, with keys or codes held by two designated officers only.'],
      ['Count and record cash in the presence of two officers at every handover.', 'Cash should be counted and recorded in the presence of at least two officers whenever it changes hands and before it is stored.'],
      ['Maintain a cash count register signed by both officers.', 'A cash count register should record each count, the amount held and the signatures of both officers present.'],
      ['Bank all unbanked cash immediately.', 'All cash currently held should be counted, recorded and banked immediately, and the deposit slip filed with the audit papers.'],
      ['Separate the duties of counting, recording and keeping cash.', 'Counting, recording and keeping cash should be assigned to different officers so that each checks the work of the others.'],
    ],
  },
  {
    title: 'Supervision of Treasury Not Satisfactory',
    conditions: [
      ['Treasury records were not reviewed by the Board.', 'There was no evidence that the Church Board or Finance Committee reviewed the cash book, receipts, vouchers or bank statements during the period.'],
      ['The cash book was not signed as reviewed.', 'The cash book carried no signature or date showing that any officer other than the Treasurer had checked it.'],
      ['Treasury reports were not on the Board agenda.', 'Board minutes show that treasury reports were not a regular agenda item, and finances were discussed only occasionally.'],
      ['Previous audit recommendations were not followed up.', 'Recommendations from the previous audit had not been implemented, and the Board had not monitored their progress.'],
      ['No surprise checks were done on the treasury.', 'No unannounced checks of cash, receipts or records were carried out by the Board or the Conference during the period.'],
    ],
    causes: [
      ['The Church Board and Finance Committee do not review treasury records.', 'The Church Board and Finance Committee have not taken up their responsibility to examine treasury records regularly.'],
      ['Officers do not understand their oversight responsibilities.', 'Board members are not fully aware of their duty under the Church Manual to oversee church finances and hold the treasury accountable.'],
      ['There is no schedule of internal reviews.', 'No timetable exists for monthly or quarterly reviews of treasury records by the Board or Finance Committee.'],
      ['The Board relies entirely on the Treasurer.', 'The Board places full trust in the Treasurer and does not see a need to check treasury work.'],
      ['Previous audit findings are not tracked.', 'There is no action log for audit recommendations, so the Board does not know which issues remain open.'],
    ],
    risks: [
      ['Errors and irregularities go undetected for long periods.', 'Without independent review, errors and irregularities in treasury records may go undetected for long periods and become harder to correct.'],
      ['Weak accountability of treasury officers.', 'Treasury officers are not held to account for their work, which weakens control over church funds.'],
      ['The same audit findings are repeated year after year.', 'Without follow-up, weaknesses reported in earlier audits remain unresolved and recur in later audits.'],
      ['Misuse of funds may continue unchecked.', 'Any misuse of funds may continue unchecked because no one other than the Treasurer examines the records.'],
      ['The Board cannot answer members’ questions on finances.', 'Board members cannot give members reliable answers about church finances because they do not review them.'],
    ],
    actions: [
      ['The Board Chairperson or Finance Committee to review and sign the cash book monthly.', 'The Board Chairperson or Finance Committee should review the cash book, receipts and vouchers every month and sign the cash book as evidence of the review.'],
      ['Include a treasury report on every Church Board agenda.', 'A treasury report should be a standing item on every Church Board agenda, and the discussion recorded in the minutes.'],
      ['The Conference to train Board members on financial oversight.', 'The Conference should train Church Board members on their financial oversight responsibilities under the Church Manual.'],
      ['Carry out surprise cash and record checks.', 'The Board should arrange occasional unannounced checks of cash on hand, receipt books and records.'],
      ['Keep an action log of audit recommendations.', 'The Board should keep an action log of audit recommendations and review progress at each meeting until all are closed.'],
    ],
  },
  {
    title: 'Payment Vouchers Lack Supporting Documentation',
    conditions: [
      ['Payment vouchers had no receipts or invoices attached.', 'Several payment vouchers examined had no receipt, invoice or other document attached to show what was bought and from whom.'],
      ['Vouchers were not approved before payment.', 'Some vouchers carried no approval signature, showing that payments were made without authorisation.'],
      ['Some payments had no voucher at all.', 'Some payments recorded in the cash book had no payment voucher, so the purpose and approval of the payment could not be confirmed.'],
      ['Vouchers lacked the payee’s acknowledgement.', 'Vouchers did not carry the signature of the person who received the money, so receipt of payment could not be confirmed.'],
      ['Supporting documents were photocopies or handwritten notes.', 'Some supporting documents were photocopies or informal handwritten notes rather than original receipts or invoices.'],
    ],
    causes: [
      ['Receipts and invoices are not demanded before payment.', 'Officers do not insist on an original receipt or invoice before money is paid out or before a voucher is approved.'],
      ['Payments are made to suppliers who do not issue receipts.', 'Purchases are made from small traders and service providers who do not issue receipts, and no alternative evidence is obtained.'],
      ['There is no checklist for approving vouchers.', 'The church has no checklist setting out the documents that must be attached before a voucher can be approved and paid.'],
      ['Approvers sign vouchers without checking attachments.', 'Officers approve vouchers without confirming that supporting documents are attached and agree with the amount claimed.'],
      ['Documents are lost after payment.', 'Receipts obtained are not filed with the vouchers and are later lost.'],
    ],
    risks: [
      ['Payments for goods or services not received.', 'Without supporting documents, the church cannot confirm that goods or services were actually received for the amounts paid.'],
      ['Funds cannot be confirmed as used for approved purposes.', 'The absence of documentation means the church cannot show that funds were spent on approved church purposes.'],
      ['Fraudulent or inflated claims are paid.', 'Claims may be inflated or false, and paying them without evidence exposes the church to financial loss.'],
      ['Expenditure cannot be verified at audit.', 'Expenditure that cannot be verified at audit may lead to a qualified audit opinion.'],
      ['Disputes with suppliers cannot be resolved.', 'Without invoices and receipts, the church has no evidence to rely on if a supplier disputes a payment.'],
    ],
    actions: [
      ['Attach an invoice or receipt and evidence of approval to every voucher before payment.', 'Every payment voucher should have an original invoice or receipt and evidence of approval attached before payment is made.'],
      ['Reject payment requests that have no supporting documents.', 'The Treasurer should reject any payment request that is not supported by an invoice, receipt or other acceptable evidence.'],
      ['Obtain a signed acknowledgement where a supplier cannot issue a receipt.', 'Where a supplier cannot issue a receipt, the church should obtain a signed acknowledgement showing the supplier’s name, contact, items and amount.'],
      ['Adopt a voucher approval checklist.', 'The Board should adopt a checklist of required documents and signatures to be completed for every voucher.'],
      ['File vouchers with their documents in number order.', 'Vouchers and their supporting documents should be filed together in voucher-number order.'],
    ],
  },
  {
    title: 'Lack of Cheque Payment Vouchers',
    conditions: [
      ['Cheque payments were made without a voucher recording who authorised the payment, why, and who received it.', 'Cheque payments were made without a voucher recording who authorised the payment, why it was made, and who received it.'],
      ['Cheque stubs were left blank.', 'Many cheque book stubs were left blank, so the payee, amount and purpose of those cheques could not be identified from church records.'],
      ['Cheques could not be traced to approvals.', 'Cheques issued could not be traced to any written approval by the Church Board or authorised officers.'],
      ['Cheque numbers were not recorded in the cash book.', 'The cash book did not show cheque numbers, so payments could not be matched to bank statements.'],
      ['Signed blank cheques were found.', 'Cheques had been signed in advance with the payee and amount left blank.'],
    ],
    causes: [
      ['No standard cheque payment voucher template or procedure is in use.', 'The church has no standard cheque payment voucher or written procedure for authorising and recording cheque payments.'],
      ['Cheques are written directly from the cheque book without a voucher.', 'Officers write cheques directly from the cheque book without first raising a voucher for approval.'],
      ['Officers are not aware of the voucher requirement.', 'Signatories and the Treasurer are not aware that every cheque must be supported by an approved voucher.'],
      ['Signatories sign cheques in advance for convenience.', 'Signatories pre-sign cheques to avoid delays when one of them is unavailable.'],
      ['Cheque books are not controlled.', 'Cheque books are not kept under lock or registered, so their use is not monitored.'],
    ],
    risks: [
      ['Money leaves the account with no audit trail — increased risk of unauthorised or fraudulent cheque payments.', 'Money leaves the account with no audit trail, which increases the risk of unauthorised or fraudulent cheque payments going unnoticed.'],
      ['Payments cannot be traced to their approvals.', 'Without vouchers, the church cannot show that each cheque was approved by authorised officers for a church purpose.'],
      ['Bank reconciliations are difficult to prepare.', 'Without voucher and cheque details, bank reconciliations cannot be prepared accurately and differences cannot be explained.'],
      ['Pre-signed cheques may be misused.', 'Signed blank cheques can be completed for any amount and payee, exposing the church to serious financial loss.'],
      ['Duplicate payments may be made.', 'Without a voucher record, the same bill may be paid more than once without being noticed.'],
    ],
    actions: [
      ['Introduce a cheque voucher for every cheque issued, signed by the preparer and approver, and acknowledged by the payee.', 'A cheque payment voucher should be raised for every cheque issued, signed by the preparer and the approver, and acknowledged by the payee on receipt.'],
      ['Use pre-numbered vouchers and file them in order.', 'The church should use pre-numbered cheque payment vouchers and file them in number order with their supporting documents.'],
      ['Record the cheque number on each voucher and in the cash book.', 'The cheque number should be recorded on each voucher and against each payment in the cash book.'],
      ['Stop signing blank cheques.', 'Signatories should never sign a cheque before the payee, amount and date are written in and the voucher is approved.'],
      ['Keep cheque books locked and keep a cheque register.', 'Cheque books should be kept under lock, and a register kept of each cheque issued, cancelled or spoilt.'],
    ],
  },
  {
    title: 'Bank Reconciliation Not Prepared Timely',
    conditions: [
      ['No bank reconciliations were prepared during the period.', 'No bank reconciliation statement was prepared for any month of the audit period.'],
      ['Reconciliations were prepared months late.', 'The bank reconciliations that exist were prepared several months after the month they relate to.'],
      ['Cash book and bank balances did not agree.', 'The cash book balance did not agree with the bank statement balance, and the difference was not explained.'],
      ['Reconciliations were not reviewed or signed.', 'Reconciliations prepared were not reviewed or signed by any officer other than the preparer.'],
      ['Old unpresented cheques were not followed up.', 'Cheques issued many months earlier remained unpresented and had not been investigated.'],
    ],
    causes: [
      ['The Treasurer has not been trained in bank reconciliation.', 'The Church Treasurer has not been trained to prepare bank reconciliations and does not know the procedure.'],
      ['Bank statements are not collected every month.', 'Monthly bank statements are not obtained from the bank, so reconciliations cannot be prepared on time.'],
      ['The cash book is not kept up to date.', 'The cash book is not written up regularly, so there is no up-to-date balance to reconcile with the bank.'],
      ['Reconciliation is not required by the Board.', 'The Church Board does not ask for monthly reconciliations, so they are not treated as a priority.'],
      ['No reconciliation template is in use.', 'There is no standard reconciliation template to guide the Treasurer.'],
    ],
    risks: [
      ['Errors, omissions and fraud in banking go undetected.', 'Without monthly reconciliations, errors, omissions and fraudulent transactions in the bank account may go undetected for long periods.'],
      ['Unpresented cheques and bank charges are not identified.', 'Bank charges, unpresented cheques and deposits not yet credited are not identified, so the true cash position is unknown.'],
      ['Cash balances are misstated.', 'Cash balances reported to the Board may be misstated because they have not been agreed with the bank.'],
      ['Unauthorised withdrawals may not be noticed.', 'Any unauthorised withdrawal from the account would not be noticed until much later.'],
      ['Late remittances are not identified.', 'Delays in remitting tithe and other funds may not be identified without a monthly comparison of bank and book records.'],
    ],
    actions: [
      ['Prepare a bank reconciliation within 10 days of each month end.', 'The Treasurer should prepare a bank reconciliation for every bank account within 10 days of each month end.'],
      ['Collect bank statements every month.', 'Bank statements should be obtained promptly every month, from the bank or through online banking.'],
      ['The Board Chairperson to review and sign each reconciliation.', 'The Board Chairperson should review each reconciliation, follow up reconciling items and sign it as evidence of review.'],
      ['Prepare reconciliations for the missing months.', 'Reconciliations should be prepared for all past months that were missed, and any unexplained differences reported to the Board.'],
      ['Investigate old unpresented cheques and differences.', 'Cheques unpresented for more than six months, and any unexplained differences, should be investigated and resolved.'],
    ],
  },
  {
    title: 'No Budget Prepared',
    conditions: [
      ['No budget was prepared for the period.', 'The church did not prepare a budget for the period under audit.'],
      ['The budget was not approved by members.', 'A draft budget was prepared but was never approved at a business meeting.'],
      ['The budget covered only some funds.', 'The budget covered only part of the church’s income and spending, leaving out local funds and projects.'],
      ['Budget preparation started after the year began.', 'The budget was prepared several months into the year, after most spending decisions had already been made.'],
      ['No record of a budget could be found.', 'Officers stated that a budget existed, but no copy or record of its approval could be produced for audit.'],
    ],
    causes: [
      ['The Finance Committee is not functional.', 'The Finance Committee, which is responsible for preparing the budget, is not functional.'],
      ['Budgeting is not on the Church Board’s calendar.', 'The Church Board has not set a date in its calendar for preparing and approving the annual budget.'],
      ['Officers lack budgeting skills.', 'Church officers have not been trained in preparing a budget and do not know the required format.'],
      ['No budget template is available.', 'The church does not have the Conference budget template to guide preparation.'],
      ['Income is considered too uncertain to budget.', 'Officers believe church income is too irregular to plan for, so no budget is attempted.'],
    ],
    risks: [
      ['Spending is not aligned with church priorities.', 'Without a budget, money is spent as needs arise rather than according to agreed church priorities and plans.'],
      ['There is no basis for controlling expenditure.', 'The Board has no approved limits against which to check or control spending.'],
      ['Over-spending and cash shortages.', 'Spending without a budget can exceed the church’s income, leading to unpaid bills, cash shortages and the use of restricted funds to cover the gap.'],
      ['Planned projects stall for lack of funds.', 'Projects started without budgeted funding may stall part-way for lack of money.'],
      ['Members cannot see how funds will be used.', 'Without an approved budget, members are not told in advance how church funds are to be used.'],
    ],
    actions: [
      ['Prepare an annual budget and approve it at a business meeting.', 'The Finance Committee should prepare an annual budget covering all funds, and members should approve it at a business meeting before the start of the year.'],
      ['Use the Conference budget template.', 'The church should use the Conference budget template to make sure all income and expenditure lines are included.'],
      ['Train the Finance Committee in budgeting.', 'The Conference should train the Finance Committee in preparing and monitoring budgets.'],
      ['Set a budget calendar.', 'The Board should set dates for drafting, reviewing and approving the budget each year.'],
      ['Base the budget on past income and planned activities.', 'The budget should be based on income from previous years and the activities planned for the coming year.'],
    ],
  },
  {
    title: 'No Budget Management',
    conditions: [
      ['Spending was not compared to the budget.', 'An approved budget existed, but actual spending was never compared with it during the year.'],
      ['Some budget lines were overspent.', 'Several budget lines were overspent without approval from the Church Board.'],
      ['Spending occurred on items not in the budget.', 'Payments were made for items that were not included in the approved budget.'],
      ['No budget reports were presented to the Board.', 'No budget-versus-actual reports were presented to the Church Board during the period.'],
      ['The budget was not revised when income changed.', 'The budget was not revised when actual income fell well below the budgeted amounts.'],
    ],
    causes: [
      ['The approved budget is not used when approving payments.', 'Officers approving payments do not check the approved budget before authorising spending.'],
      ['Actual spending is not compared to the budget.', 'Nobody is assigned to compare actual spending with the budget during the year.'],
      ['No budget variance reports are prepared.', 'The Treasurer does not prepare variance reports showing where spending differs from the budget.'],
      ['The budget is treated as a formality.', 'The budget is prepared to meet a requirement but is not used as a tool for managing spending.'],
      ['Payments are not recorded against budget lines.', 'Payments are not recorded against budget lines, so totals per line cannot be produced.'],
    ],
    risks: [
      ['Spending goes beyond approved amounts.', 'Without monitoring, spending can exceed approved amounts without anyone noticing until funds run out.'],
      ['Funds are used for unapproved purposes.', 'Money may be spent on items members did not approve, which defeats the purpose of the budget.'],
      ['Planned projects are not achieved.', 'Funds intended for planned projects may be used elsewhere, so the projects are not completed.'],
      ['Over-spending and cash shortages.', 'Unmonitored spending can run ahead of income during the year, leaving the church short of cash to meet its obligations and remittances.'],
      ['The Board cannot take timely corrective action.', 'Without regular reports, the Board cannot see problems early enough to correct them.'],
    ],
    actions: [
      ['Check every payment against the approved budget line.', 'Before approving any payment, officers should confirm that it falls within the approved budget line and that funds are available.'],
      ['Prepare quarterly budget-versus-actual reports for the Church Board.', 'The Treasurer should prepare a quarterly report comparing actual income and spending with the budget, for review by the Church Board.'],
      ['Obtain Board approval for any spending above budget.', 'Any spending above the approved budget, or on items not budgeted, should first be approved by the Church Board and recorded in the minutes.'],
      ['Record payments against budget lines.', 'Each payment should be recorded against its budget line so that totals can be compared with the budget.'],
      ['Revise the budget when income changes significantly.', 'Where income changes significantly, the budget should be revised and approved again.'],
    ],
  },
  {
    title: 'No Ledger Books Prepared During the Period',
    conditions: [
      ['No ledgers were maintained during the period.', 'The church did not maintain ledgers for any of its funds during the period under audit.'],
      ['Only a cash book was kept.', 'All transactions were recorded only in a cash book, with no separate record for each fund.'],
      ['Ledgers were incomplete.', 'Ledgers were opened but not posted for several months of the period.'],
      ['Ledger totals did not agree with the cash book.', 'The totals in the ledgers did not agree with the cash book, and the differences were not explained.'],
      ['Fund balances were not shown.', 'No record showed the balance held in each fund at the end of each month.'],
    ],
    causes: [
      ['The Treasurer records transactions only in a cash book.', 'The Treasurer records all receipts and payments only in a cash book and does not post them to fund ledgers.'],
      ['The Treasurer lacks bookkeeping training.', 'The Treasurer has not been trained in bookkeeping or the use of fund ledgers.'],
      ['Ledger books have not been provided.', 'The church has not been provided with ledger books or an accounting tool.'],
      ['Bookkeeping is left until the year end.', 'Posting to the ledgers is left until the end of the year and then not done.'],
      ['No one reviews the books of account.', 'No officer reviews the books, so missing ledgers are not noticed.'],
    ],
    risks: [
      ['Fund balances cannot be determined.', 'Without ledgers, the church cannot determine how much is held in each fund at any time.'],
      ['Trust funds may be misapplied.', 'Tithe and other trust funds may be mixed with local funds and used for unintended purposes.'],
      ['Financial statements cannot be prepared accurately.', 'Accurate financial statements cannot be prepared without ledgers summarising each fund.'],
      ['Errors in the cash book are not detected.', 'Without ledgers to cross-check totals, errors in the cash book go unnoticed.'],
      ['The audit trail is weak.', 'Transactions cannot easily be traced from source documents to fund balances, which weakens the audit trail.'],
    ],
    actions: [
      ['Maintain fund ledgers for tithe, offerings, local funds and projects.', 'The church should maintain separate ledgers for tithe, offerings, local church funds and each project.'],
      ['Post every transaction monthly and agree the totals to the cash book.', 'Every transaction should be posted to the ledgers monthly, and ledger totals agreed with the cash book.'],
      ['The Conference to provide ledger books and training.', 'The Conference should provide ledger books or an accounting tool and train the Treasurer in their use.'],
      ['Write up ledgers for the missing months.', 'Ledgers should be written up for all months of the period that were not posted.'],
      ['The Finance Committee to review the ledgers quarterly.', 'The Finance Committee should review the ledgers every quarter and sign them.'],
    ],
  },
  {
    title: 'Filing System Needs to Be Improved',
    conditions: [
      ['Financial documents were kept loose.', 'Vouchers, receipts, bank slips and statements were kept loose in bags or boxes, in no particular order.'],
      ['Documents could not be found for audit.', 'Several documents requested during the audit could not be found.'],
      ['Records were stored in an unsafe place.', 'Financial records were stored where they were exposed to damp, pests or unauthorised access.'],
      ['Documents for different years were mixed.', 'Records for different years and funds were mixed together.'],
      ['Records were kept at an officer’s home.', 'Some church financial records were kept at an officer’s home rather than at the church.'],
    ],
    causes: [
      ['No designated files or cabinet are available for records.', 'The church has not provided box files or a cabinet for storing financial records.'],
      ['Documents are kept loose.', 'Documents are put aside loose after use instead of being filed.'],
      ['There is no filing procedure.', 'There is no agreed procedure for how and where records should be filed.'],
      ['Records are not handed over between officers.', 'When officers change, records are not formally handed over, and some are lost.'],
      ['No one is responsible for records.', 'No officer has been assigned responsibility for keeping church records.'],
    ],
    risks: [
      ['Loss of financial records.', 'Documents kept without a filing system are easily lost, damaged or destroyed.'],
      ['A weak audit trail.', 'Missing or disorganised documents make it hard to trace and confirm transactions, which weakens the audit trail.'],
      ['Delays in audits and reporting.', 'Time is wasted searching for documents, which delays audits and reports.'],
      ['Records cannot be produced when needed.', 'The church may be unable to produce records required by the Conference, members or authorities.'],
      ['Records are not kept for the required seven years.', 'Records may not be kept for the seven years required by ICPAU guidance and Conference policy.'],
    ],
    actions: [
      ['Open box files by month and category.', 'The church should open box files for each month and each category of document.'],
      ['Keep files in a lockable cabinet.', 'Files should be kept in a lockable cabinet at the church.'],
      ['File vouchers, deposit slips and receipts in date order.', 'Vouchers, deposit slips and receipts should be filed in date and number order as soon as they are processed.'],
      ['Hand over records formally when officers change.', 'Records should be handed over with a signed list whenever treasury officers change.'],
      ['Keep records for at least seven years.', 'Financial records should be retained for at least seven years.'],
    ],
  },
  {
    title: 'Absence of Finance Committee',
    conditions: [
      ['No Finance Committee was in place during the period.', 'The church had no Finance Committee during the period under audit.'],
      ['A committee was appointed but did not meet.', 'A Finance Committee was appointed, but there is no record that it ever met.'],
      ['Financial decisions were made by one or two officers.', 'Financial decisions were made by one or two officers without committee review.'],
      ['No minutes of committee meetings were kept.', 'Where meetings were said to have taken place, no minutes were available.'],
      ['The committee’s role was not defined.', 'The Finance Committee had no written terms of reference.'],
    ],
    causes: [
      ['The Church Board has not appointed a Finance Committee as required by the Church Manual.', 'The Church Board has not appointed a Finance Committee as the Church Manual requires.'],
      ['Members are not aware of the committee’s role.', 'Church members and officers are not aware of the role and importance of the Finance Committee.'],
      ['Committee members lack financial skills.', 'Members appointed to the committee lack the financial knowledge to carry out its work.'],
      ['Meetings are not scheduled.', 'No meeting schedule has been set for the committee.'],
      ['Members who left were not replaced.', 'Committee members who transferred or resigned were not replaced.'],
    ],
    risks: [
      ['Financial decisions are made without review.', 'Without a Finance Committee, financial decisions are made by individuals without review or challenge.'],
      ['Increased risk of misuse of funds.', 'The lack of committee oversight increases the risk that church funds are misused.'],
      ['No budget preparation or monitoring.', 'Budget preparation and monitoring, which are the committee’s responsibilities, are not done.'],
      ['Weak accountability to members.', 'Members have no committee through which financial matters are examined on their behalf.'],
      ['Non-compliance with the Church Manual.', 'The church does not comply with the Church Manual requirement to have a Finance Committee.'],
    ],
    actions: [
      ['Appoint a Finance Committee at the next Church Board meeting.', 'The Church Board should appoint a Finance Committee at its next meeting.'],
      ['Minute the committee’s terms of reference.', 'The committee’s terms of reference should be written down and recorded in the Board minutes.'],
      ['The committee to meet at least once a month.', 'The Finance Committee should meet at least once a month and keep minutes.'],
      ['Include members with financial knowledge.', 'The committee should include members with accounting or financial experience.'],
      ['The Conference to orient the new committee.', 'The Conference should give the new committee an orientation on its duties.'],
    ],
  },
  {
    title: 'Timely Reporting to Stakeholders Not Sufficient',
    conditions: [
      ['Financial reports were not given to members.', 'No financial reports were presented to members during the period.'],
      ['Reports to the Conference were submitted late.', 'Monthly reports to the Conference were submitted after the due dates.'],
      ['Business meetings were not held as required.', 'Business meetings, at which financial reports are presented, were not held as required.'],
      ['Reports presented were incomplete.', 'Reports presented to members did not cover all church funds.'],
      ['Members’ questions on finances were not answered.', 'Questions raised by members about church finances were not answered.'],
    ],
    causes: [
      ['The Church Board does not schedule financial reporting to members.', 'The Church Board does not schedule financial reports to members in its calendar.'],
      ['Reports are not prepared on time.', 'Financial reports are not prepared on time because the books are not up to date.'],
      ['There is no reporting calendar.', 'The church has no calendar setting dates for reports to members and to the Conference.'],
      ['Business meetings are not planned.', 'Business meetings are not planned in the church calendar.'],
      ['Officers avoid presenting reports.', 'Officers avoid presenting reports for fear of criticism from members.'],
    ],
    risks: [
      ['Loss of member confidence and reduced giving.', 'Members who are not informed about church finances may lose confidence and reduce their giving.'],
      ['Members cannot hold officers accountable.', 'Without reports, members cannot hold officers accountable for the use of church funds.'],
      ['Conference reporting deadlines are missed.', 'Late reports prevent the Conference from monitoring the church’s finances on time.'],
      ['Rumours and disputes about finances arise.', 'A lack of information can lead to rumours and disputes about how money is used.'],
      ['Problems are discovered late.', 'Financial problems may come to light only when they have become serious.'],
    ],
    actions: [
      ['Present financial reports at each quarterly business meeting.', 'The Treasurer should present a financial report at each quarterly business meeting.'],
      ['Submit monthly reports to the Conference by the set deadline.', 'Monthly reports should be submitted to the Conference by the set deadline.'],
      ['Adopt an annual reporting calendar.', 'The Board should adopt an annual calendar of reporting dates to members and to the Conference.'],
      ['Post a summary of finances on the notice board.', 'A summary of income and spending should be posted on the church notice board each quarter.'],
      ['Answer members’ questions in writing where needed.', 'Questions from members about finances should be answered at the meeting or in writing afterwards.'],
    ],
  },
];

/** Bounced cheques and bank charges sit under Bank Reconciliation Not Prepared Timely as extra options. */
export const MERGED_INTO: Record<string, string> = { 'Bounced Cheques and Unnecessary Bank Charges': 'Bank Reconciliation Not Prepared Timely' };
const LIBRARY: Entry[] = (() => {
  const all = [...BASE, ...MORE_LIBRARY];
  const out = all.filter((e) => !MERGED_INTO[e.title]).map((e) => ({ ...e }));
  for (const e of all.filter((x) => MERGED_INTO[x.title])) {
    const host = out.find((x) => x.title === MERGED_INTO[e.title])!;
    for (const k of ['conditions', 'causes', 'risks', 'actions'] as const) {
      host[k] = [...host[k], ...e[k].filter(([sh]) => !host[k].some(([h]) => h === sh))];
    }
  }
  return out;
})();

/** The standard key observations as the 2.3 drop-downs use them (short phrases). */
export interface KeyObsTemplate { title: string; conditions: string[]; causes: string[]; risks: string[]; actions: string[] }
export const KEY_OBSERVATIONS: KeyObsTemplate[] = LIBRARY.map((e) => ({
  title: e.title,
  conditions: e.conditions.map((x) => x[0]),
  causes: e.causes.map((x) => x[0]),
  risks: e.risks.map((x) => x[0]),
  actions: e.actions.map((x) => x[0]),
}));

export const findKeyObs = (title: string) => KEY_OBSERVATIONS.find((k) => k.title.toLowerCase() === title.trim().toLowerCase());

export type ObsField = 'conditions' | 'causes' | 'risks' | 'actions';
/** The detailed Section 5 wording for a short phrase picked in 2.3 (falls back to the phrase itself). */
export function detailOf(title: string, field: ObsField, short: string): string {
  const e = LIBRARY.find((x) => x.title.toLowerCase() === title.trim().toLowerCase());
  return e?.[field].find((x) => x[0] === short)?.[1] ?? short;
}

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
  'Church Board Minutes Not Available': { area: 'Governance & Oversight', rating: 'MODERATE', owner: 'Church Clerk' },
  'Financial Statements Do Not Show a Fair View': { area: 'Books of Account & Record Keeping', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Cash Summaries Do Not Tally with Cash Received': { area: 'Cash & Collections Management', rating: 'CRITICAL', owner: 'Church Treasurer' },
  'Funds Signed Out for Banking Not Banked': { area: 'Bank & Cash Management', rating: 'CRITICAL', owner: 'Church Treasurer' },
  'Loose Offerings Not Receipted': { area: 'Cash & Collections Management', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Bank Transactions Not Recorded in Church Books': { area: 'Books of Account & Record Keeping', rating: 'MODERATE', owner: 'Church Treasurer' },
  'Cash Expensed at Source': { area: 'Cash & Collections Management', rating: 'CRITICAL', owner: 'Church Treasurer' },
  'No Bank Slips on File': { area: 'Books of Account & Record Keeping', rating: 'MODERATE', owner: 'Church Treasurer' },
  'Trust Funds Not Remitted to the Conference': { area: 'Assets & Compliance', rating: 'CRITICAL', owner: 'Church Treasurer' },
  'Expenditure Not Authorised by the Church Board': { area: 'Expenditure & Payment Processing', rating: 'SIGNIFICANT', owner: 'Board Chairperson' },
  'No Asset Register': { area: 'Assets & Compliance', rating: 'MODERATE', owner: 'Church Clerk' },
  'Bank Account Opened Without Board Authority': { area: 'Bank & Cash Management', rating: 'SIGNIFICANT', owner: 'Board Chairperson' },
  'Records Not Provided for Audit': { area: 'Governance & Oversight', rating: 'SIGNIFICANT', owner: 'Church Treasurer' },
  'Lack of Segregation of Duties': { area: 'Cash & Collections Management', rating: 'SIGNIFICANT', owner: 'Board Chairperson' },
};
