// Shared form controls, the editable table and the "Paste from Excel" dialog.
import { useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { fmtUGX, parseAmount } from '../model';

export function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`field${wide ? ' wide' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export function Text({ value, onChange, placeholder, type = 'text' }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return <input className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function Area({ value, onChange, rows = 3, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return <textarea className="input" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[] }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => typeof o === 'string'
        ? <option key={o} value={o}>{o || '—'}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function Section({ title, kicker, actions, children }: { title: string; kicker?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="editor-section">
      <div className="editor-head">
        <div>
          {kicker && <div className="kicker">{kicker}</div>}
          <h2>{title}</h2>
        </div>
        <div className="grow" />
        {actions}
      </div>
      {children}
    </div>
  );
}

/** Split clipboard text from Excel / Google Sheets into rows and cells. Handles quoted cells. */
export function parseClipboard(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const t = text.replace(/\r\n?/g, '\n');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (quoted) {
      if (ch === '"' && t[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
}

export interface Col<T> {
  key: keyof T & string;
  label: string;
  width?: string;
  kind?: 'text' | 'amount' | 'select';
  options?: string[];
  readOnly?: boolean;
}

export function EditableTable<T extends Record<string, unknown>>({
  cols, rows, onChange, blank, footer, pasteLabel, fixedRows,
}: {
  cols: Col<T>[]; rows: T[]; onChange: (rows: T[]) => void; blank: () => T;
  footer?: ReactNode; pasteLabel?: string; fixedRows?: boolean;
}) {
  const [paste, setPaste] = useState(false);
  const set = (i: number, k: string, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const fromRows = (data: string[][]) => {
    // Drop a header row if its amount columns are not numbers.
    const amountIdx = cols.findIndex((c) => c.kind === 'amount');
    let body = data;
    const looksLikeHeader = (cells: string[]) =>
      amountIdx >= 0
        ? cells[amountIdx] !== undefined && parseAmount(cells[amountIdx]) === null && /[a-z]/i.test(cells[amountIdx])
        : cells.some((c, i) => cols[i] && c.toLowerCase() === cols[i].label.toLowerCase());
    if (body.length && looksLikeHeader(body[0])) body = body.slice(1);
    const next = body.map((cells) => {
      const r = blank() as Record<string, unknown>;
      cols.forEach((c, ci) => {
        const v = cells[ci] ?? '';
        r[c.key] = c.kind === 'amount' ? parseAmount(v) : v;
      });
      return r as T;
    });
    onChange(next);
    setPaste(false);
  };
  return (
    <div className="table-block">
      <div className="table-tools">
        <button className="btn ghost" onClick={() => setPaste(true)}><Icon name="grid" size={16} />{pasteLabel ?? 'Paste from Excel'}</button>
        {!fixedRows && <button className="btn ghost" onClick={() => onChange([...rows, blank()])}><Icon name="rowAdd" size={16} />Add row</button>}
      </div>
      <div className="table-scroll">
        <table className="edit-table">
          <thead><tr>{cols.map((c) => <th key={c.key} style={{ width: c.width }} className={c.kind === 'amount' ? 'num' : ''}>{c.label}</th>)}{!fixedRows && <th style={{ width: 36 }} aria-label="Remove" />}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {cols.map((c) => (
                  <td key={c.key} className={c.kind === 'amount' ? 'num' : ''}>
                    {c.readOnly ? <span className="cell-static">{String(r[c.key] ?? '')}</span>
                      : c.kind === 'select' ? (
                        <select className="cell" value={String(r[c.key] ?? '')} onChange={(e) => set(i, c.key, e.target.value)}>
                          {(c.options ?? []).map((o) => <option key={o} value={o}>{o || '—'}</option>)}
                        </select>
                      ) : c.kind === 'amount' ? (
                        <AmountCell value={r[c.key] as number | null} onChange={(v) => set(i, c.key, v)} />
                      ) : (
                        <input className="cell" value={String(r[c.key] ?? '')} onChange={(e) => set(i, c.key, e.target.value)} />
                      )}
                  </td>
                ))}
                {!fixedRows && <td><button className="icon-btn" aria-label="Remove row" onClick={() => onChange(rows.filter((_, j) => j !== i))}><Icon name="close" size={14} /></button></td>}
              </tr>
            ))}
          </tbody>
          {footer && <tfoot>{footer}</tfoot>}
        </table>
      </div>
      {paste && <PasteDialog cols={cols.map((c) => c.label)} onCancel={() => setPaste(false)} onApply={fromRows} />}
    </div>
  );
}

function AmountCell({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      className="cell num"
      inputMode="decimal"
      value={draft ?? fmtUGX(value)}
      onFocus={() => setDraft(value === null ? '' : String(value))}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => { onChange(parseAmount(draft ?? '')); setDraft(null); }}
    />
  );
}

export function PasteDialog({ cols, onCancel, onApply }: { cols: string[]; onCancel: () => void; onApply: (rows: string[][]) => void }) {
  const [text, setText] = useState('');
  const rows = parseClipboard(text);
  return (
    <div className="modal-backdrop" onMouseDown={onCancel}>
      <div className="modal" role="dialog" aria-label="Paste from Excel" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head"><Icon name="grid" color="#fff" /><span>Paste from Excel</span><div className="grow" /><button className="icon-btn light" aria-label="Close" onClick={onCancel}><Icon name="close" size={18} color="#fff" /></button></div>
        <div className="modal-body">
          <p className="muted">In Excel or Google Sheets, select the cells in this order: <b>{cols.join(' | ')}</b>. Copy them, then paste below. The pasted rows replace the rows in this table.</p>
          <textarea className="input mono" rows={8} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Click here and press Ctrl + V" />
          {rows.length > 0 && (
            <div className="table-scroll" style={{ maxHeight: 200 }}>
              <table className="edit-table small">
                <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{rows.slice(0, 20).map((r, i) => <tr key={i}>{cols.map((_, j) => <td key={j}>{r[j] ?? ''}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          <div className="row end">
            <span className="muted">{rows.length ? `${rows.length} row${rows.length > 1 ? 's' : ''} found` : ''}</span>
            <div className="grow" />
            <button className="btn" onClick={onCancel}>Cancel</button>
            <button className="btn primary" disabled={!rows.length} onClick={() => onApply(rows)}>Replace table rows</button>
          </div>
        </div>
      </div>
    </div>
  );
}
