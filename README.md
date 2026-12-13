# Audit Flow — CUC Internal Audit Report Automation System

Offline Windows desktop application (.exe) for the **Central Uganda Conference (CUC) of the Seventh-day Adventist Church — Uganda Union Mission** to compose standardized internal audit reports for local churches.

## Planned features
- Split-screen workspace with a live A4 report preview (strict black-on-white output, no square-bracket placeholders)
- Minimal-input Finding Composer: type a Finding Title and Condition; Audit Area, Risk Rating, Cause, Risk, and Action Required auto-fill from the 15-item CUC audit library
- "Paste from Excel" on every data table (Scope, Income, Expenditure, Tithe Remittance, Internal Controls, Evidence Schedules, Compliance Checklist) with UGX formatting and auto-totals
- Auto-computed Executive Summary (risk counts, key observations, opinion checkmark)
- Load Sample Church (Kaleerwe SDA) / Blank New Audit
- Print, Export to PDF and Word (.docx)
- Fully offline: local file storage, no internet required

## Planned stack
Electron + React + TypeScript, packaged as a Windows installer / portable .exe with electron-builder. Local storage in JSON project files (`.auditflow`).

## Status
Design phase — choosing a UI direction from 10 interactive samples. Full spec: [docs/SPEC.md](docs/SPEC.md).
