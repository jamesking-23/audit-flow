# Role & Objective
You are a senior product designer and full-stack software engineer. Build a web-based **Internal Audit Report Automation System** for the **Central Uganda Conference (CUC) of the Seventh-day Adventist Church (Uganda Union Mission)**. 

The application must follow **Google Material Design 3 (M3)** UI principles (clean surfaces, subtle elevation, crisp typography, responsive split-screen workspace with a live A4 document preview) while enforcing strict, standardized formatting on the generated output report.

---

# Core Requirements & Rules

## 1. Strict Output Report Styling (Print / A4 Document Preview / Export)
- **Monochrome Black Font Only:** All text, headers, borders, checkmarks, and table cells in the generated report MUST be strictly pure black (`#000000`) on a white (`#FFFFFF`) background. Do NOT use colored text, colored badges, colored shading, or gray fonts in the final rendered report.
- **No Square Brackets (`[]`):** Strip and prohibit all placeholder square brackets (`[KALEERWE SDA CHURCH]`, `[01/01/2025]`, `[YEAR]`, `[NNN]`, etc.) across the entire generated report. Unfilled fields should render cleanly as blank lines or clean empty table cells, and filled fields should render directly as plain text without brackets.

## 2. Minimal-Input Finding Composer (Dropdown-Driven Automation)
Design the Finding Entry workflow so the auditor only has to type two fields:
1. **Finding Title** (text input with smart autocomplete suggestions from the CUC audit library)
2. **Condition** (textarea describing what was observed)

Once a Finding Title is entered or selected, the system must automatically populate—and allow refinement via structured dropdowns—the remaining parameters:
- **Audit Area / Financial Cycle** (Dropdown: Cash & Collections Management, Expenditure & Payment Processing, Bank & Cash Management, Budgeting & Planning, Books of Account & Record Keeping, Governance & Oversight, Governance & Member Accountability, Payroll & Statutory Obligations, Assets & Compliance)
- **Risk Rating** (Dropdown: `CRITICAL` [Immediate — within 7 days], `SIGNIFICANT` [30 days], `MODERATE` [90 days], `MINOR / ADVISORY` [Next audit cycle / 6 months])
- **Cause** (Dropdown pre-populated with CUC/ICPAU standard root causes + option to customize)
- **Risk / Implication** (Dropdown pre-populated with standard financial/governance risks + option to customize)
- **Action Required** (Dropdown pre-populated with standard corrective actions, responsible owner, and deadline + option to customize)
- **Agreed Action / Management Response** *(Blended from 2018 Management Report format)*: Optional text field for Church Board/Treasurer response, plus an optional **"Management Response Matrix"** export toggle (4-column table: `Audit Observation` | `Risk/Implication` | `Recommendation` | `Agreed Action/Comment`).
- **Optional Evidence Schedule per Finding:** Allow attaching a compact table (e.g., `Date` | `Item / Voucher Description` | `Amount (UGX)`) for findings that cite specific unsupported transactions.

## 3. MS Excel Table Paste Feature ("Paste from Excel")
Every report section that contains a data table must include a **"Paste from Excel"** button/modal (or direct paste zone) that parses tab-separated (`\t`) and newline-separated (`\n`) clipboard data copied directly from Microsoft Excel or Google Sheets:
- When pasted, it **replaces** the existing table rows in that section with the newly pasted rows, automatically formatting numeric currency columns (UGX) and recalculating totals where applicable.
- Support Excel paste on:
  1. **Section 1.2:** Scope of the Audit (`Audit Area / Financial Cycle` | `Included in Scope` | `Remarks / Limitation`)
  2. **Section 3.1:** Income Analysis (`Income Category` | `Actual (UGX)`) — auto-calculates `TOTAL INCOME`
  3. **Section 3.2:** Expenditure Analysis (`Expenditure Category` | `Actual (UGX)`) — auto-calculates `TOTAL EXPENDITURE` and `NET SURPLUS / (DEFICIT)`
  4. **Section 3.3:** Tithe Remittance Compliance Schedule (`Month` | `Tithe Collected (UGX)` | `Amount Remitted (UGX)`) — auto-calculates `TOTAL`
  5. **Section 4:** Internal Controls Assessment (`Control Activity` | `Rating [S/NI/U/NA]` | `Risk Level`)
  6. **Section 5 (Per-Finding Evidence Table):** Optional transaction schedule (`Date` | `Description` | `Amount (UGX)`)
  7. **Section 6:** Statutory & SDA Compliance Checklist (`Compliance Requirement` | `Compliant [Yes/No/NA]`)

---

# Complete Report Structure to Generate

1. **Header Block:**
   - CENTRAL UGANDA CONFERENCE / SEVENTH-DAY ADVENTIST CHURCH / Uganda Union Mission
   - INTERNAL AUDIT REPORT — `<Church Name>`
   - Audit Period (`From` to `To`), Report Reference No. (`CUC-IA-<YEAR>-<NNN>`), Prepared by, Addressee (`Central Uganda Conference Management Committee`), Copy to (`Conference Treasurer | Church Board Chairperson | Uganda Union Mission Auditor`), Report Date, Classification (`CONFIDENTIAL — FOR INTERNAL USE ONLY`).
2. **Section 1 — Audit Engagement Details:**
   - Two-column metadata table (`Audit Entity Information` | `Audit Team Information`: Church Name, Physical Address, District/Region, Registration No., NGO Bureau No., Church Treasurer, Board Chairperson, Audit Period, Field Visit Dates, Lead Auditor, ICPAU Membership No., Supporting Auditors, Audit Supervisor, Conference Treasurer, Ref Numbers, Report Issued Date).
   - **1.1 Audit Standards & Basis:** Standard ICPAU, SDA Auditing/Accounting Manuals, GC Working Policy Sections B & BA, Uganda Union Mission Manual, Uganda NGO Act 2016, Income Tax Act Cap 340, NSSF Act Cap 222, CUC Bylaws.
   - **1.2 Scope of the Audit:** Dynamic table with Excel paste support.
3. **Section 2 — Executive Summary:**
   - **2.1 Overall Audit Opinion:** Interactive selector (`UNQUALIFIED (Clean)`, `QUALIFIED`, `ADVERSE`, `DISCLAIMER`) rendering a crisp black checkmark (`✓`) in the report.
   - **2.2 Summary of Findings by Risk Rating:** Auto-computed counts (`NO. FOUND`, `NO. REPEATED`, `ACTION REQUIRED WITHIN`) synced live from Section 5 findings.
   - **2.3 Key Observations Narratives:** Auto-generated concise executive summary list derived from Section 5 findings (`Condition`, `Cause`, `Risk`, `Action Required`).
4. **Section 3 — Financial Performance Overview:**
   - **3.1 Income Analysis** (with Excel paste & auto-total)
   - **3.2 Expenditure Analysis** (with Excel paste, auto-total & Net Surplus/Deficit calculation)
   - **3.3 Tithe Remittance Compliance Schedule** (12-month Jan–Dec table with Excel paste, auto-totals, and 30-day GC Working Policy compliance note)
5. **Section 4 — Internal Controls Assessment:**
   - Grouped by `Cash & Collections`, `Banking & Reconciliation`, `Expenditure & Authorisation`, `Payroll & Statutory Obligations`, `Records & Documentation`, `Governance & Board Oversight`, and `Compliance` (with Excel paste support).
6. **Section 5 — Detailed Audit Findings:**
   - Sequential numbered findings (`FINDING 1 | Ref: CUC-IA-<YEAR>-F001`) showing checked risk rating box, `Audit Area / Financial Cycle`, `Finding Title`, `CONDITION`, `CAUSE`, `RISK`, `ACTION REQUIRED`, optional `EVIDENCE SCHEDULE`, and optional `AGREED ACTION / MANAGEMENT RESPONSE`.
7. **Section 6 — Statutory & SDA Compliance Checklist:**
   - Grouped compliance table (`Registration & Legal`, `Tithe & Remittance`, `Payroll & Statutory Deductions`, `Financial Reporting`, `Governance`) with Excel paste support.
8. **Section 7 — Auditor's Formal Opinion & Signatures:**
   - **7.1 Management Responsibility Statement**
   - **7.2 Auditor's Opinion Statement** (synced with Section 2.1 + editable `Basis for Opinion` narrative)
   - **7.3 Signature Block** (`Prepared By — Auditor`, `Reviewed By — Conference Treasurer`, `Acknowledged By — Church Board Chairperson` with the 14-day Board tabling undertaking)
9. **Section 8 — Report Distribution & Action Tracking Log:**
   - Distribution table (`Recipient`, `Role/Position`, `Date Issued`, `Mode`, `Signature/Ack.`) + 1 Corinthians 4:2 footer and 7-year ICPAU retention notice.

---

# Pre-Loaded Taxonomy & Sample Data
Pre-populate the dropdown library with all 14 standard CUC church audit observations (e.g., *Spending of Money Directly Out of Collections*, *Banking of Funds Not Regular*, *Loose Filing of Bank Slips*, *Supervision of Treasury Not Done*, *Payment Vouchers Lacked Supporting Back-Up Documentation*, *Lack of Cheque Payment Vouchers*, *No Bank Reconciliation Statements Prepared*, *Shared Bank Account Between Two Churches*, *No Budgets Prepared*, *No Ledger Books Prepared*, *No Financial Statements Prepared*, *Need to Improve Filing System*, *No Finance Committee in Place*, *Custody of Unbanked Cash Not Ascertained*, *Performance Reports Not Given to Members*), and include a **"Load Sample Church (Kaleerwe SDA)"** button alongside a **"Blank New Audit"** mode and **Print / Export to PDF & Word (.docx)** actions.