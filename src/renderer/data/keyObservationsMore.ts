// More key observations, drawn from Conference audit reports (Masanafu) and church committee reviews (Nansana).
// Same format as keyObservations.ts: [short phrase for the drop-down, detailed wording for the findings table].

type Pair = [string, string];
export interface MoreEntry { title: string; conditions: Pair[]; causes: Pair[]; risks: Pair[]; actions: Pair[] }

export const MORE_LIBRARY: MoreEntry[] = [
  {
    title: 'Church Board Minutes Not Available',
    conditions: [
      ['Board minutes were not available for the period.', 'It was not clear whether Church Board meetings were held during the period, as no Board minutes were available for audit.'],
      ['Minutes were incomplete or unsigned.', 'The Board minutes available were incomplete and were not signed by the chairperson and secretary.'],
      ['Financial decisions were not minuted.', 'Financial decisions such as spending approvals and banking arrangements were not recorded in any Board minutes.'],
      ['Board meetings were held irregularly.', 'The Church Board met only a few times during the period, leaving long gaps without any Board oversight.'],
    ],
    causes: [
      ['The church clerk does not keep a minute book.', 'The church clerk does not maintain a minute book or file in which Board minutes are recorded and kept.'],
      ['No calendar of Board meetings is set.', 'The Church Board has no calendar of regular meetings, so meetings are called only when an issue arises.'],
      ['Minutes are not filed after meetings.', 'Minutes are written on loose paper and not filed, so they are lost after the meeting.'],
      ['Officers changed without handing over records.', 'Records were not handed over when the clerk and other officers changed.'],
    ],
    risks: [
      ['Affects planning of church activities.', 'Without minutes, church activities are not planned and followed up in an orderly way, and decisions cannot be traced.'],
      ['Spending cannot be traced to Board approval.', 'Payments cannot be confirmed as approved by the Church Board, increasing the risk of unauthorised expenditure.'],
      ['Decisions are disputed later.', 'Without written minutes, Board decisions can be disputed or reversed later.'],
      ['Weak accountability of church leadership.', 'Members and the Conference cannot see how the church is being governed.'],
    ],
    actions: [
      ['Have minutes filed in both hard and soft copy.', 'Board minutes should be written for every meeting, signed by the chairperson and secretary, and filed in both hard and soft copy.'],
      ['Hold Church Board meetings at least monthly.', 'The Church Board should meet at least once a month according to an agreed calendar.'],
      ['Record every financial decision in the minutes.', 'Every approval of spending, banking arrangement and financial policy should be recorded in the Board minutes with a minute number.'],
      ['Hand over records formally when officers change.', 'The minute book and files should be handed over with a signed list whenever the clerk or secretary changes.'],
    ],
  },
  {
    title: 'Financial Statements Do Not Show a Fair View',
    conditions: [
      ['Financial statements did not show a true and fair view.', 'The financial statement in place did not show a fair view of the church’s financial state, as its figures were not supported by the church records.'],
      ['Figures in statements could not be traced to records.', 'Amounts reported in the financial statements could not be traced to the cash book, receipts or bank statements.'],
      ['Statements left out some funds.', 'The statements did not include all church funds and accounts.'],
    ],
    causes: [
      ['Statements are prepared from estimates, not records.', 'Statements are prepared from estimates or memory instead of being drawn from actual records.'],
      ['Books are not reconciled before reporting.', 'The cash book and bank are not reconciled before statements are prepared.'],
      ['No review of statements before presentation.', 'No one checks the statements against the records before they are presented.'],
    ],
    risks: [
      ['Unreliable financial decisions based on wrong information.', 'The Board and members make financial decisions on the basis of wrong information.'],
      ['Misappropriation of funds.', 'Inaccurate statements can conceal the misappropriation of church funds.'],
      ['Loss of credibility with members and the Conference.', 'Members and the Conference lose confidence in the church’s financial reports.'],
    ],
    actions: [
      ['Prepare statements from actual data, on time.', 'Proper financial statements should be drawn from actual data and prepared on time to show the church’s true financial position and obligations.'],
      ['Reconcile the books before reporting.', 'The cash book should be reconciled with the bank before any statement is prepared.'],
      ['Have statements reviewed before presentation.', 'The Finance Committee should check each statement against the records before it is presented.'],
    ],
  },
  {
    title: 'Cash Summaries Do Not Tally with Cash Received',
    conditions: [
      ['Cash declared was less than actual cash received.', 'Cash summaries did not tally with the actual cash received; the cash declared was always less than the cash received, resulting in undeclared cash.'],
      ['Cash summaries were not verified by an independent person.', 'Cash summaries were not verified by any person other than the one who prepared them.'],
      ['One person handled cash, receipting and the summary.', 'Internal controls over cash collections were not in place, as the Treasurer alone handled cash, receipting and the preparation of the cash summary.'],
      ['Cash summaries were missing for some Sabbaths.', 'No cash summaries were available for several Sabbaths during the period.'],
    ],
    causes: [
      ['No segregation of duties over collections.', 'Counting, receipting and summarising collections are done by the same person, with no independent check.'],
      ['Cash summaries are not countersigned.', 'Cash summaries are not countersigned by a second officer at the time of counting.'],
      ['Treasurer performs clerical rather than supervisory duties.', 'The Treasurer does the clerical work personally instead of supervising others who do it.'],
    ],
    risks: [
      ['Intentional misappropriation of funds.', 'Collections can be under-declared and the difference taken without detection.'],
      ['Errors, omissions and fraud may not easily be detected.', 'Without independent verification, errors, omissions and fraud in collections may not easily be detected.'],
      ['Loss of membership trust and reduced giving.', 'Members who learn that offerings are not fully declared lose trust, which reduces participation in tithe and offering returns.'],
    ],
    actions: [
      ['Have cash summaries prepared and countersigned by different persons.', 'Cash summaries should be prepared by personnel other than the supervisor and countersigned by another person other than the preparer.'],
      ['Design job descriptions and internal checks.', 'Job descriptions should be designed and internal checks put in place that assign responsibilities to safeguard church resources.'],
      ['Attach bank slips to the respective cash summaries.', 'The bank slip for each deposit should be attached to the respective cash summary as proof of banking.'],
      ['Treasurer to play a supervisory role.', 'The Treasurer should play a supervisory role rather than a clerical one.'],
    ],
  },
  {
    title: 'Funds Signed Out for Banking Not Banked',
    conditions: [
      ['Less money was banked than was signed out for banking.', 'On reconciling funds signed out by the Treasurer as taken for banking with the actual banking done, it was observed that less money was always banked.'],
      ['No supervisory check of amounts banked.', 'There was no supervisory check comparing the amounts taken for banking with the deposits made.'],
      ['Some deposits could not be traced to bank statements.', 'Some deposits recorded in church books could not be traced to the bank statements.'],
    ],
    causes: [
      ['No reconciliation of collections to deposits.', 'Amounts collected and taken for banking are never reconciled with bank deposits.'],
      ['One officer takes money to the bank alone.', 'A single officer takes collections to the bank without anyone confirming the deposit.'],
      ['Finance Committee is not active.', 'The Finance Committee is not active, so treasury work is not supervised.'],
    ],
    risks: [
      ['Failure to distinguish between personal and church funds.', 'Church money held by officers becomes mixed with personal funds.'],
      ['Direct financial loss to the church.', 'Money taken for banking but not deposited is a direct financial loss to the church.'],
      ['Loss through undetected omission, error and fraud.', 'Church resources are lost because omissions, errors and fraud are not followed up.'],
    ],
    actions: [
      ['Hold persons responsible to account for the financial loss.', 'The persons responsible should be held to account for the money not banked.'],
      ['Reconcile funds taken for banking with deposits monthly.', 'Amounts taken for banking should be reconciled with bank deposits every month and differences followed up.'],
      ['Segregate duties over banking.', 'Segregation of duties should be put in place so that the person counting, the person banking and the person recording are different.'],
    ],
  },
  {
    title: 'Bounced Cheques and Unnecessary Bank Charges',
    conditions: [
      ['Issued cheques bounced for lack of funds.', 'Cheques issued by the church bounced because the account did not have enough funds, resulting in bank charges.'],
      ['Remittance cheques to the Conference bounced.', 'Remittance cheques sent to the Conference/district bounced, delaying remittances and attracting charges.'],
      ['Emergency top-up deposits were made before remittances.', 'Urgent deposits were made just before district transfers to cover insufficient balances.'],
    ],
    causes: [
      ['Funds are not banked in time.', 'Collections are not banked in time, so balances are insufficient when cheques are presented.'],
      ['Cheques are issued without checking the balance.', 'Cheques are written without first confirming that the account has enough funds.'],
      ['Reconciliations are not done.', 'Monthly reconciliations are not done, so the true balance is not known.'],
    ],
    risks: [
      ['Financial loss through bank charges.', 'The church loses money through penalty charges on each bounced cheque.'],
      ['Church funds are not monitored by management.', 'Repeated bounced cheques show that church funds are not monitored by management.'],
      ['Damage to the church’s reputation with the bank and Conference.', 'Bounced cheques damage the church’s standing with the bank and the Conference.'],
    ],
    actions: [
      ['Hold persons responsible to account for the financial loss.', 'The persons responsible should account for the bank charges caused by bounced cheques.'],
      ['Reconcile funds before issuing cheques.', 'Periodic reconciliations should be prepared to confirm that funds are available before any expenditure is made.'],
      ['Bank collections promptly.', 'Collections should be banked promptly so that the account always has enough funds.'],
    ],
  },
  {
    title: 'Loose Offerings Not Receipted',
    conditions: [
      ['Loose offerings were not receipted throughout the period.', 'Loose offerings collected during services were not receipted at any time during the period audited.'],
      ['Loose offerings were not recorded separately.', 'Loose offerings were mixed with other collections and not recorded separately.'],
      ['Some offerings were not entered in any record.', 'Some offerings counted on Sabbath were not entered in any church record.'],
    ],
    causes: [
      ['No procedure for receipting loose offerings.', 'The church has no procedure for counting, recording and receipting loose offerings.'],
      ['Treasury responsibilities rest with one individual.', 'One person handles all treasury duties, so collections are not independently recorded.'],
    ],
    risks: [
      ['Incomplete information in church records.', 'Church records are incomplete because loose offerings are not captured.'],
      ['Misappropriation of funds.', 'Unrecorded offerings can be taken without detection.'],
    ],
    actions: [
      ['Ensure complete recording of all church financial information.', 'All collections, including loose offerings, should be counted, recorded and receipted on the day they are received.'],
      ['Ensure treasury responsibilities are handled by more than one individual.', 'Treasury responsibilities should be shared among more than one individual so that each checks the others.'],
    ],
  },
  {
    title: 'Bank Transactions Not Recorded in Church Books',
    conditions: [
      ['Bank charges were not recorded in the church records.', 'Bank charges shown on the bank statements were not recorded in the church records.'],
      ['Cheques received and banked were not recorded in church books.', 'Cheques received and banked by the church were not recorded in the church books.'],
      ['Some withdrawals had no entry in the cash book.', 'Some withdrawals on the bank statement had no matching entry in the cash book.'],
    ],
    causes: [
      ['Monthly reconciliations are not prepared.', 'Without monthly reconciliations, items on the bank statement are not picked up and recorded.'],
      ['Bank statements are not reviewed.', 'Bank statements are not reviewed against the books.'],
    ],
    risks: [
      ['Lack of supervision of treasury.', 'Unrecorded bank items show a lack of supervision of the treasury.'],
      ['Failure to identify omissions, errors or fraud.', 'Omissions, errors and fraud are not identified and corrected.'],
      ['Understatement of funds.', 'Church funds are understated in the books.'],
    ],
    actions: [
      ['Prepare monthly reconciliation statements and make adjustments.', 'Monthly reconciliation statements should be prepared and appropriate adjustments made on time.'],
      ['Review bank statements against the books every month.', 'The Board Chairperson or Finance Committee should review bank statements against the books every month.'],
    ],
  },
  {
    title: 'Cash Expensed at Source',
    conditions: [
      ['Cash was expensed at source and recorded on the cash summary.', 'Cash was normally spent at source and recorded on the cash receipt summary, with no attachments to support authorisation, approval and accountability.'],
      ['Expenses were paid from collections before banking.', 'Expenses were paid directly from collections before the balance was banked.'],
      ['Payments from collections had no approval.', 'Payments made from collections had no evidence of approval.'],
    ],
    causes: [
      ['No petty cash system.', 'The church has no approved petty cash float for small expenses.'],
      ['Treasury is not supervised.', 'Treasury activities are not supervised, so spending from collections goes unchecked.'],
    ],
    risks: [
      ['Fertile ground for misappropriation of funds.', 'Spending from collections provides fertile ground for misappropriation of funds.'],
      ['Income and expenditure are misstated.', 'Income and expenditure are misstated because collections are netted off.'],
    ],
    actions: [
      ['Emphasise intact banking.', 'All collections should be banked intact.'],
      ['Establish internal check procedures to ensure all receipts are banked.', 'Internal check procedures should ensure that all cash receipts are banked.'],
      ['Avoid expenditure out of collections.', 'No expenditure should be paid out of collections.'],
    ],
  },
  {
    title: 'No Bank Slips on File',
    conditions: [
      ['There were no bank slips on file.', 'There were no bank deposit slips on file for the period.'],
      ['Bank slips were not attached to cash summaries.', 'Bank slips were not attached to the cash summaries they relate to.'],
    ],
    causes: [
      ['No filing procedure for bank slips.', 'There is no procedure for filing bank slips with cash summaries.'],
      ['Deposits made through agents without slips.', 'Deposits made through bank agents were not supported by slips.'],
    ],
    risks: [
      ['Errors and fraud are not easily detected.', 'Missing information means errors and fraud are not easily detected.'],
      ['Lack of checks and balances.', 'There is a lack of checks and balances in managing church finances.'],
      ['Misappropriation of funds is concealed.', 'Missing slips can conceal the misappropriation of funds.'],
    ],
    actions: [
      ['Attach all bank slips to cash summaries.', 'Internal check procedures should ensure that all bank slips are attached to the cash summaries.'],
      ['Do monthly reconciliations to have accurate reports.', 'Monthly reconciliations should be done and necessary adjustments made to have accurate reports.'],
    ],
  },
  {
    title: 'Trust Funds Not Remitted to the Conference',
    conditions: [
      ['Trust funds collected were not remitted to the Conference Treasury.', 'Trust funds collected during the period were not fully remitted to the Conference Treasury (see the trust funds schedule).'],
      ['Tithe was remitted late.', 'Tithe was remitted to the Conference later than 30 days after the month of collection.'],
      ['Remittances were not supported by records.', 'Remittances made could not be matched to collection records.'],
    ],
    causes: [
      ['No segregation of duties as required by accounting practice.', 'There is no segregation of duties over the collection and remittance of trust funds.'],
      ['Trust funds are used for local expenses.', 'Trust funds are used to meet local church expenses instead of being remitted.'],
      ['Remittances are not reconciled with collections.', 'Collections and remittances are not reconciled by fund.'],
    ],
    risks: [
      ['Trust funds not remitted.', 'Funds held in trust for the Conference are not remitted.'],
      ['Management is not sensitive to financial information.', 'Management is not sensitive to financial information.'],
      ['Timely reporting of finances is weak.', 'Timely reporting of finances is weak.'],
    ],
    actions: [
      ['Remit outstanding funds to the CUC treasury.', 'All outstanding trust funds should be remitted to the CUC treasury.'],
      ['Put in place internal controls over movement of funds.', 'Internal control measures should be put in place to control the movement of funds, safeguard church funds and keep clean records, checked and verified by designated individuals and properly filed.'],
      ['Reconcile collections and remittances by fund every month.', 'Trust fund collections and remittances should be reconciled by fund every month.'],
    ],
  },
  {
    title: 'Expenditure Not Authorised by the Church Board',
    conditions: [
      ['Local church expenditure had no minute action.', 'Funds expensed as local church funds during the period had no Board minute action to support the expenditure.'],
      ['Cash withdrawn from the bank had no accountability on file.', 'Cash drawn from the bank had no accountability on file.'],
      ['Payments exceeded approved requisitions.', 'Amounts withdrawn exceeded the amounts requested and approved on requisitions.'],
    ],
    causes: [
      ['The Board does not approve expenditure.', 'Expenditure is not brought before the Church Board for approval.'],
      ['Internal controls are not functional.', 'Internal controls over spending are not functional.'],
    ],
    risks: [
      ['Unauthorised expenditure.', 'Church funds are spent without authority.'],
      ['Misappropriation of church funds.', 'Unauthorised spending can conceal the misappropriation of church funds.'],
    ],
    actions: [
      ['All expenditure should be authorised by the Church Board.', 'All expenditure should be authorised by the Church Board and minuted.'],
      ['Corrective action is needed to rectify this anomaly.', 'Corrective action should be taken to account for the unsupported expenditure.'],
      ['Establish a finance committee to oversee church finances.', 'A Finance Committee should be established to oversee church finances.'],
    ],
  },
  {
    title: 'No Asset Register',
    conditions: [
      ['The church had no asset register in place.', 'We noted that the church had no asset register in place.'],
      ['Assets were not labelled or counted.', 'Church assets were not labelled, and no count of assets had been carried out.'],
    ],
    causes: [
      ['No officer is responsible for church assets.', 'No officer has been assigned responsibility for keeping a record of church assets.'],
      ['Assets are not recorded when acquired.', 'Assets bought or donated are not recorded when acquired.'],
    ],
    risks: [
      ['The value and quantity of church assets is unknown.', 'The value and quantity of the church’s assets is unknown.'],
      ['There are no safeguards on church assets.', 'There are no safeguards on church assets.'],
      ['Loss and misuse of church property may not be noticed.', 'Loss and misuse of church property may not easily be noticed.'],
    ],
    actions: [
      ['Put in place an asset register.', 'An asset register should be put in place, recording each asset, its location, value and date of acquisition.'],
      ['Count and label church assets yearly.', 'Church assets should be counted and labelled every year and the register updated.'],
    ],
  },
  {
    title: 'Bank Account Opened Without Board Authority',
    conditions: [
      ['A second bank account was operated by the church.', 'The church operated more than one bank account, and no Board minute authorising the additional account was available.'],
      ['Cheque books for different accounts looked alike.', 'The cheque books for the different accounts carried the same name, making it difficult to tell which account a cheque was drawn on.'],
      ['Most payments went through the unauthorised account.', 'Most payments were made from the additional account rather than the main operations account.'],
    ],
    causes: [
      ['Accounts are opened without Board approval.', 'Bank accounts were opened without the approval of the Church Board.'],
      ['Signatories do not check which account they sign on.', 'Signatories sign cheques without confirming the account they are drawn on.'],
    ],
    risks: [
      ['Funds can be moved outside Board oversight.', 'An unauthorised account allows funds to be moved outside the oversight of the Board.'],
      ['Transactions are hidden from reports.', 'Transactions in the additional account may be left out of financial reports.'],
    ],
    actions: [
      ['Obtain Board approval for every bank account.', 'Every church bank account should be approved by the Church Board and recorded in the minutes.'],
      ['Close or regularise unauthorised accounts.', 'Any account opened without authority should be closed or regularised by the Board.'],
      ['Report all accounts in financial statements.', 'All bank accounts should be included in the church’s financial statements.'],
    ],
  },
  {
    title: 'Records Not Provided for Audit',
    conditions: [
      ['Records requested were not provided for audit.', 'Records requested for audit were not provided, despite repeated requests.'],
      ['The Treasurer did not respond to requests for clarification.', 'We contacted the Treasurer to clarify the irregularities observed but did not receive any response.'],
    ],
    causes: [
      ['Records are kept privately by officers.', 'Church records are kept privately by officers rather than at the church.'],
      ['No requirement to make records available.', 'Officers are not aware of the requirement to make records available for audit.'],
    ],
    risks: [
      ['The audit cannot be completed.', 'The audit scope is limited because key records were not provided.'],
      ['Irregularities may be concealed.', 'Withholding records may conceal irregularities.'],
    ],
    actions: [
      ['Provide all requested records within 14 days.', 'All requested records should be provided to the auditor within 14 days.'],
      ['Keep church records at the church.', 'All church financial records should be kept at the church and be available for inspection.'],
    ],
  },
  {
    title: 'Lack of Segregation of Duties',
    conditions: [
      ['One person handled cash, receipting and recording.', 'One officer handled receiving cash, issuing receipts, recording and banking.'],
      ['The Treasurer performed clerical rather than supervisory duties.', 'The Treasurer performed the clerical work personally rather than supervising it.'],
    ],
    causes: [
      ['No job descriptions for treasury officers.', 'Treasury officers have no written job descriptions.'],
      ['Too few people are involved in the treasury.', 'Too few people are appointed to share treasury duties.'],
    ],
    risks: [
      ['Errors and fraud are not detected.', 'Errors and fraud are not detected because no one checks another’s work.'],
      ['Micro-management of treasury by the supervisor.', 'The supervisor micro-manages the treasury instead of overseeing it.'],
    ],
    actions: [
      ['Design job descriptions.', 'Job descriptions should be designed for each treasury role.'],
      ['Segregation of duties should be done.', 'Receiving, recording, banking and approving should be assigned to different people.'],
    ],
  },
];

/** The Masanafu report headings, in report order. Findings are grouped under these. */
export const CATEGORIES = [
  'Church Board Minutes and Meetings',
  'Church Budget',
  'Financial Reports',
  'Deficiencies in Internal Controls',
  'Policy Compliance',
  'Assets Register',
  'Other Matters',
] as const;

/** Heading each standard issue belongs to. */
export const CATEGORY_OF: Record<string, string> = {
  'Church Board Minutes Not Available': 'Church Board Minutes and Meetings',
  'Absence of Finance Committee': 'Church Board Minutes and Meetings',
  'Supervision of Treasury Not Satisfactory': 'Church Board Minutes and Meetings',
  'Expenditure Not Authorised by the Church Board': 'Church Board Minutes and Meetings',
  'No Budget Prepared': 'Church Budget',
  'No Budget Management': 'Church Budget',
  'No Financial Statement Prepared': 'Financial Reports',
  'Financial Statements Do Not Show a Fair View': 'Financial Reports',
  'Timely Reporting to Stakeholders Not Sufficient': 'Financial Reports',
  'No Ledger Books Prepared During the Period': 'Financial Reports',
  'Trust Funds Not Remitted to the Conference': 'Policy Compliance',
  'No Asset Register': 'Assets Register',
};
export const categoryOf = (title: string) => CATEGORY_OF[title] ?? (title ? 'Deficiencies in Internal Controls' : 'Other Matters');
