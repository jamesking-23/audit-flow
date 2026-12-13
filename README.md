# Audit Flow

Offline Windows desktop app for the **Central Uganda Conference (CUC) of the Seventh-day Adventist Church — Uganda Union Mission**. It turns an auditor's notes into a standardised internal audit report for a local church.

## What it does

- **Classic Navy workspace**: ribbon (File, Home, Findings, Tables, Review, Export), a section outline with progress, an editor, and a live A4 preview.
- **File panel**: File opens a full-height side panel with Info, New, Open, Save, Print, Export, **My details** (auditor settings) and **Check for updates**.
- **Finding composer**: type a title and the condition. Area, risk rating, cause, risk, action, owner and due date fill from the 15-item CUC library, and coded C/R/A drop-downs let you refine them. Each finding can have an optional evidence schedule and a management response.
- **Paste from Excel** on every table: scope, income, expenditure, tithe, controls, evidence and compliance. UGX amounts are formatted and totals recalculate automatically.
- **Auto-calculated sections**: 2.2 counts by risk rating, 2.3 key observations, net surplus or deficit, tithe variance, and the 2.1 ✓ mirrored into 7.2.
- **Strict output**: the report is pure black on white with no square brackets, and blank fields print as clean lines.
- **Output**: Print, PDF and Word (.docx), with an optional Management Response Matrix.
- **Offline first**: audits are `.auditflow` files on your PC, and the app autosaves your work continuously.
- **Updates**: when online, new versions download in the background and install when the app closes. This can be switched off in File › Check for updates.

## Getting the Windows app

Every push to `main` builds the app on GitHub:

1. Go to **Actions › Build Windows app** and open the latest run.
2. Download **AuditFlow-Windows**. It contains:
   - `AuditFlow-Setup-x.y.z.exe`, the installer (Start menu and desktop shortcut, opens `.auditflow` files)
   - `AuditFlow-Portable-x.y.z.exe`, which runs without installing, for example from a USB drive

The app is not code-signed yet, so Windows SmartScreen may warn on first run. Choose *More info › Run anyway*.

## Publishing an update

1. Raise `version` in `package.json` (for example 0.1.0 → 0.2.0) and commit.
2. Tag and push: `git tag v0.2.0 && git push origin v0.2.0`.
3. The workflow publishes a GitHub Release. Installed apps pick it up the next time they are online.

> Auto-update downloads from GitHub Releases, which must be publicly readable. While this repository is private, publish releases to a public releases-only repository or make this one public.

## Developing

```bash
npm install
npm start          # build and run in Electron
npm run preview    # interface only, in a normal browser at http://localhost:5173
npm run dist       # Windows installer + portable .exe in release/
```

Structure:

```
src/main/        Electron main process (files, settings, PDF/print, updates) and preload bridge
src/renderer/    React interface
  App.tsx              shell: title bar, ribbon, File panel, outline, editor, preview
  components/          Composer, Sections (1–4, 6–8), Report (A4 output), ui (tables, Excel paste)
  data/library.ts      CUC audit library, standards, controls, compliance checklist
  data/sample.ts       Kaleerwe SDA sample audit
  exportDocx.ts        Word export
docs/SPEC.md     original specification
```
