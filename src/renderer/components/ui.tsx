// Shared form controls, the editable table and the "Paste from Excel" dialog.
import { ask } from './confirm';
import { useState, type ReactNode, type ClipboardEvent } from 'react';
import { Icon } from './Icon';
import { fmtUGX, parseAmount, numericCols, gridTotals, totalLabelCol, type Grid } from '../model';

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

/**
 * Split clipboard text from Excel / Google Sheets into rows and cells, exactly as copied.
 * Handles quoted cells (line breaks or tabs inside a cell). Blank rows inside the table are kept;
 * blank rows at the start and end are dropped. Every row is padded to the widest row.
 */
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
  const trimmed = rows.map((r) => r.map((c) => c.trim()));
  const filled = (r: string[]) => r.some((c) => c !== '');
  while (trimmed.length && !filled(trimmed[0])) trimmed.shift();
  while (trimmed.length && !filled(trimmed[trimmed.length - 1])) trimmed.pop();
  // Drop empty columns at the far right (Excel sometimes copies a trailing tab).
  let width = Math.max(0, ...trimmed.map((r) => r.length));
  while (width > 1 && trimmed.every((r) => !(r[width - 1] ?? ''))) width--;
  return trimmed.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
}

const hasLetters = (c: string) => /[a-z]/i.test(c);
const isAmount = (c: string) => /[0-9]/.test(c) && !hasLetters(c) && parseAmount(c) !== null;

/** A first row is a header when it has words and no amounts, and the next row has amounts or differs in kind. */
export function looksLikeHeader(first: string[], next?: string[]): boolean {
  if (!first.some(hasLetters) || first.some(isAmount)) return false;
  if (!next) return true;
  if (first.some((c, i) => hasLetters(c) && isAmount(next[i] ?? ''))) return true;
  // All-text tables: treat the first row as headings when it is fully filled and short (typical heading row).
  return first.every((c) => c !== '' && c.length <= 40) && next.some((c) => c.length > 40 || c === '');
}

export function toGrid(data: string[][], fallbackHeaders: string[]): Grid {
  const width = Math.max(...data.map((r) => r.length));
  if (data.length > 1 && looksLikeHeader(data[0], data[1])) return { headers: data[0], rows: data.slice(1) };
  const headers = Array.from({ length: width }, (_, i) => fallbackHeaders[i] ?? `Column ${i + 1}`);
  return { headers, rows: data };
}

/** Turn a table into clipboard data Excel understands: tab-separated text plus an HTML table. */
export function tableToClipboard(headers: string[], rows: (string | number | null)[][]) {
  const cellText = (v: string | number | null) => {
    const t = v === null || v === undefined ? '' : String(v);
    return /[\t\n"]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const tsv = [headers, ...rows].map((r) => r.map(cellText).join('\t')).join('\r\n');
  const esc = (v: string | number | null) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = `<table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => (typeof c === 'number' ? `<td style="mso-number-format:'\\#\\,\\#\\#0'">${c}</td>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
  return { tsv, html };
}

export async function copyTable(headers: string[], rows: (string | number | null)[][]): Promise<boolean> {
  const { tsv, html } = tableToClipboard(headers, rows);
  try {
    if ('ClipboardItem' in window) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([tsv], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
    } else {
      await navigator.clipboard.writeText(tsv);
    }
    return true;
  } catch {
    try { await navigator.clipboard.writeText(tsv); return true; } catch { return false; }
  }
}

export interface Col<T> {
  key: keyof T & string;
  label: string;
  width?: string;
  kind?: 'text' | 'amount' | 'select';
  options?: string[];
  readOnly?: boolean;
}

/**
 * A report table. "Paste from Excel" (or Ctrl+V on the table) replaces it with the copied rows.
 * When the copied table has the standard number of columns it fills them; otherwise the table
 * takes the pasted shape exactly (custom), and the report prints it as pasted.
 */
export function EditableTable<T extends Record<string, unknown>>({
  cols, rows, onChange, blank, footer, pasteLabel, fixedRows, custom, onCustom, totals,
}: {
  cols: Col<T>[]; rows: T[]; onChange: (rows: T[]) => void; blank: () => T;
  footer?: ReactNode; pasteLabel?: string; fixedRows?: boolean;
  custom?: Grid; onCustom?: (g: Grid | null) => void; totals?: boolean;
}) {
  const [paste, setPaste] = useState(false);
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('');
  const set = (i: number, k: string, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  // Copy the table as shown (with its headings) so it can be pasted into Excel, edited, and pasted back.
  const copy = async () => {
    const ok = custom
      ? await copyTable(custom.headers, custom.rows.map((r) => r.map((c) => { const n = parseAmount(c); return n !== null && /^[\d,.()\s-]+$/.test(c) ? n : c; })))
      : await copyTable(cols.map((c) => c.label), rows.map((r) => cols.map((c) => (c.kind === 'amount' ? (r[c.key] as number | null) : String(r[c.key] ?? '')))));
    setCopied(ok ? 'ok' : 'fail');
    window.setTimeout(() => setCopied(''), 2500);
  };

  const apply = (data: string[][]) => {
    setPaste(false);
    if (!data.length) return;
    const width = data[0].length;
    const tooMany = fixedRows && data.length - (looksLikeHeader(data[0], data[1]) ? 1 : 0) > rows.length;
    if ((width !== cols.length || tooMany) && onCustom) { onCustom(toGrid(data, cols.map((c) => c.label))); return; }
    let body = data;
    if (body.length > 1 && looksLikeHeader(body[0], body[1])) body = body.slice(1);
    else if (body.length === 1 && cols.some((c, i) => (body[0][i] ?? '').toLowerCase() === c.label.toLowerCase())) body = [];
    const next = body.map((cells) => {
      const r = blank() as Record<string, unknown>;
      cols.forEach((c, ci) => { const v = cells[ci] ?? ''; r[c.key] = c.kind === 'amount' ? parseAmount(v) : v; });
      return r as T;
    });
    onCustom?.(null);
    onChange(next);
  };

  // Ctrl+V straight onto the table pastes the whole copied table. Pasting one value into a cell works as normal.
  const onPaste = (e: ClipboardEvent) => {
    const text = e.clipboardData.getData('text/plain').replace(/\r?\n$/, '');
    if (!text.includes('\t') && !text.includes('\n')) return;
    e.preventDefault();
    apply(parseClipboard(text));
  };

  return (
    <div className="table-block" onPaste={onPaste}>
      <div className="table-tools">
        <button className="btn ghost" onClick={() => setPaste(true)}><Icon name="grid" size={16} />{pasteLabel ?? 'Paste from Excel'}</button>
        <button className="btn ghost" onClick={copy}><Icon name="copy" size={16} />{copied === 'ok' ? 'Copied — paste into Excel' : copied === 'fail' ? 'Copy failed' : 'Copy for Excel'}</button>
        {custom ? (
          <>
            <button className="btn ghost" onClick={() => onCustom?.({ ...custom, rows: [...custom.rows, custom.headers.map(() => '')] })}><Icon name="rowAdd" size={16} />Add row</button>
            <button className="btn ghost" onClick={() => onCustom?.({ headers: [...custom.headers, `Column ${custom.headers.length + 1}`], rows: custom.rows.map((r) => [...r, '']) })}><Icon name="table" size={16} />Add column</button>
            <div className="grow" />
            <button className="btn ghost" onClick={async () => { if (await ask('Go back to the standard columns? The pasted table will be removed.', { ok: 'Use standard columns' })) onCustom?.(null); }}>Standard columns</button>
          </>
        ) : !fixedRows && <button className="btn ghost" onClick={() => onChange([...rows, blank()])}><Icon name="rowAdd" size={16} />Add row</button>}
      </div>
      {custom ? <GridEditor grid={custom} onChange={(g) => onCustom?.(g)} totals={totals} /> : (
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
                            {[...new Set([...(c.options ?? []), String(r[c.key] ?? '')])].map((o) => <option key={o} value={o}>{o || '—'}</option>)}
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
      )}
      <div className="muted small">{custom ? `Pasted table: ${custom.headers.length} columns × ${custom.rows.length} rows, printed exactly as pasted.` : 'Tip: copy any table in Excel, click on this table and press Ctrl + V.'}</div>
      {paste && <PasteDialog onCancel={() => setPaste(false)} onApply={apply} expected={cols.map((c) => c.label)} />}
    </div>
  );
}

/** Editor for a pasted (free-form) table: editable headings and cells, any size. */
function GridEditor({ grid, onChange, totals }: { grid: Grid; onChange: (g: Grid) => void; totals?: boolean }) {
  const num = numericCols(grid);
  const tot = gridTotals(grid);
  const setCell = (r: number, c: number, v: string) => onChange({ ...grid, rows: grid.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) });
  const setHead = (c: number, v: string) => onChange({ ...grid, headers: grid.headers.map((h, j) => (j === c ? v : h)) });
  const delCol = (c: number) => { if (grid.headers.length > 1) onChange({ headers: grid.headers.filter((_, j) => j !== c), rows: grid.rows.map((r) => r.filter((_, j) => j !== c)) }); };
  return (
    <div className="table-scroll">
      <table className="edit-table grid-table">
        <thead>
          <tr>
            {grid.headers.map((h, c) => (
              <th key={c} className={num[c] ? 'num' : ''}>
                <div className="head-cell">
                  <input className="cell head" aria-label={`Column ${c + 1} heading`} value={h} onChange={(e) => setHead(c, e.target.value)} />
                  {grid.headers.length > 1 && <button className="icon-btn" aria-label={`Remove column ${c + 1}`} onClick={() => delCol(c)}><Icon name="close" size={12} /></button>}
                </div>
              </th>
            ))}
            <th style={{ width: 36 }} aria-label="Remove" />
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((row, r) => (
            <tr key={r}>
              {row.map((v, c) => <td key={c}><input className={`cell ${num[c] ? 'num' : ''}`} value={v} onChange={(e) => setCell(r, c, e.target.value)} /></td>)}
              <td><button className="icon-btn" aria-label="Remove row" onClick={() => onChange({ ...grid, rows: grid.rows.filter((_, i) => i !== r) })}><Icon name="close" size={14} /></button></td>
            </tr>
          ))}
        </tbody>
        {totals && tot.some((t) => t !== null) && (
          <tfoot><tr>{tot.map((t, c) => <td key={c} className={t !== null ? 'num' : ''}><b>{t !== null ? fmtUGX(t) : c === totalLabelCol(grid) ? 'TOTAL' : ''}</b></td>)}<td /></tr></tfoot>
        )}
      </table>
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

export function PasteDialog({ onCancel, onApply, expected }: { onCancel: () => void; onApply: (rows: string[][]) => void; expected: string[] }) {
  const [text, setText] = useState('');
  const rows = parseClipboard(text);
  const width = rows[0]?.length ?? 0;
  const standard = width === expected.length;
  return (
    <div className="modal-backdrop" onMouseDown={onCancel}>
      <div className="modal wide" role="dialog" aria-label="Paste from Excel" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head"><Icon name="grid" color="#fff" /><span>Paste from Excel</span><div className="grow" /><button className="icon-btn light" aria-label="Close" onClick={onCancel}><Icon name="close" size={18} color="#fff" /></button></div>
        <div className="modal-body">
          <p className="muted">Copy any table in Excel or Google Sheets, with or without its heading row, and paste it below. It replaces this table exactly as copied, whatever the number of columns or rows. The standard columns for this table are <b>{expected.join(' | ')}</b>.</p>
          <textarea className="input mono" rows={6} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Click here and press Ctrl + V" />
          {rows.length > 0 && (
            <div className="table-scroll" style={{ maxHeight: 240 }}>
              <table className="edit-table small">
                <tbody>{rows.slice(0, 50).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          <div className="row end">
            <span className="muted">{rows.length ? `${width} column${width === 1 ? '' : 's'} × ${rows.length} row${rows.length === 1 ? '' : 's'} · ${standard ? 'fills the standard columns' : 'kept exactly as pasted'}` : ''}</span>
            <div className="grow" />
            <button className="btn" onClick={onCancel}>Cancel</button>
            <button className="btn primary" disabled={!rows.length} onClick={() => onApply(rows)}>Replace table</button>
          </div>
        </div>
      </div>
    </div>
  );
}
