// Shared form controls, the editable table and the "Paste from Excel" dialog.
import { ask } from './confirm';
import { useEffect, useRef, useState, type ReactNode, type ClipboardEvent } from 'react';
import { Icon } from './Icon';
import {
  fmtUGX, parseAmount, numericCols, gridTotals, totalLabelCol, evalCells, evalGrid, userTotals, isFormula, cellRef, colName,
  gridInsertRow, gridDeleteRows, gridInsertCol, gridDeleteCols, type Grid,
} from '../model';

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
      ? await copyTable(custom.headers, evalGrid(custom).rows.map((r) => r.map((c) => { const n = parseAmount(c); return n !== null && /^[\d,.()\s-]+$/.test(c) ? n : c; })))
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
            <button className="btn ghost" onClick={async () => { if (await ask('Go back to the standard table? This spreadsheet version is removed and the standard table, as it was, comes back.', { ok: 'Use standard table' })) onCustom?.(null); }}>Standard table</button>
          </>
        ) : (
          <>
            {!fixedRows && <button className="btn ghost" onClick={() => onChange([...rows, blank()])}><Icon name="rowAdd" size={16} />Add row</button>}
            {onCustom && <button className="btn ghost" title="Turn this table into a small spreadsheet: add or remove rows and columns, Σ Sum, formulas" onClick={() => onCustom({
              headers: cols.map((c) => c.label),
              rows: rows.map((r) => cols.map((c) => (c.kind === 'amount' ? fmtUGX(r[c.key] as number | null) : String(r[c.key] ?? '')))),
            })}><Icon name="table" size={16} />Edit as spreadsheet</button>}
          </>
        )}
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
      <div className="muted small">{custom ? `Spreadsheet: ${custom.headers.length} columns × ${custom.rows.length} rows, printed as shown.` : 'Tip: copy any table in Excel, click on this table and press Ctrl + V.'}</div>
      {paste && <PasteDialog onCancel={() => setPaste(false)} onApply={apply} expected={cols.map((c) => c.label)} />}
    </div>
  );
}

type Sel = { r0: number; c0: number; r1: number; c1: number };
const norm = (s: Sel) => ({ r0: Math.min(s.r0, s.r1), r1: Math.max(s.r0, s.r1), c0: Math.min(s.c0, s.c1), c1: Math.max(s.c0, s.c1) });

/** A cell of the spreadsheet: shows a formula's result, and the formula itself while being edited. */
function SheetCell({ raw, shown, num, onChange, label }: { raw: string; shown: string; num: boolean; onChange: (v: string) => void; label: string }) {
  const [editing, setEditing] = useState(false);
  const f = isFormula(raw);
  return (
    <input className={`cell ${num ? 'num' : ''} ${f && !editing ? 'formula' : ''} ${shown.startsWith('#') && f ? 'err' : ''}`}
      aria-label={label} value={editing || !f ? raw : shown}
      onFocus={() => setEditing(true)} onBlur={() => setEditing(false)}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
  );
}

/** Mini spreadsheet for a free-form table: lettered columns and numbered rows, select cells by clicking
 *  or dragging (Shift+click extends), insert and delete rows and columns, and Sum the selected cells into a
 *  cell of your choice. Any cell starting with = is a formula, e.g. =SUM(B1:B5) or =B2-C2. */
function GridEditor({ grid, onChange, totals }: { grid: Grid; onChange: (g: Grid) => void; totals?: boolean }) {
  const [sel, setSel] = useState<Sel | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const drag = useRef(false);
  useEffect(() => { const up = () => { drag.current = false; }; window.addEventListener('mouseup', up); return () => window.removeEventListener('mouseup', up); }, []);
  useEffect(() => { if (!pick) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPick(null); setMsg(''); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [pick]);
  const vals = evalCells(grid);
  const shownGrid = evalGrid(grid);
  const num = numericCols(grid);
  const tot = gridTotals(grid);
  const auto = totals && !userTotals(grid) && tot.some((t) => t !== null);
  const s = sel ? norm(sel) : null;
  const inSel = (r: number, c: number) => !!s && r >= s.r0 && r <= s.r1 && c >= s.c0 && c <= s.c1;
  const setCell = (r: number, c: number, v: string) => onChange({ ...grid, rows: grid.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) });
  const setHead = (c: number, v: string) => onChange({ ...grid, headers: grid.headers.map((h, j) => (j === c ? v : h)) });
  const rangeText = (x: ReturnType<typeof norm>) => (x.r0 === x.r1 && x.c0 === x.c1 ? cellRef(x.r0, x.c0) : `${cellRef(x.r0, x.c0)}:${cellRef(x.r1, x.c1)}`);
  const say = (t: string) => { setMsg(t); window.setTimeout(() => setMsg((m) => (m === t ? '' : m)), 4000); };

  const down = (r: number, c: number, e: React.MouseEvent) => {
    if (pick) {
      e.preventDefault();
      setCell(r, c, `=SUM(${pick})`);
      setSel({ r0: r, c0: c, r1: r, c1: c }); setPick(null);
      say(`${cellRef(r, c)} now adds up ${pick}.`);
      return;
    }
    if (e.shiftKey && sel) { e.preventDefault(); setSel({ ...sel, r1: r, c1: c }); return; }
    drag.current = true;
    setSel({ r0: r, c0: c, r1: r, c1: c });
  };
  const enter = (r: number, c: number) => { if (drag.current && sel) setSel({ ...sel, r1: r, c1: c }); };

  /** Σ: with several cells selected, the next cell clicked receives their sum. With one cell selected,
   *  it adds up the figures directly above it (or, if none, to its left), like Excel's AutoSum. */
  const sum = () => {
    if (!s) { say('Select the cells to add up first.'); return; }
    if (s.r0 !== s.r1 || s.c0 !== s.c1) { setPick(rangeText(s)); setMsg(`Now click the cell where the sum of ${rangeText(s)} should go. Esc cancels.`); return; }
    const { r0: r, c0: c } = s;
    const isN = (rr: number, cc: number) => typeof vals[rr]?.[cc] === 'number';
    let top = r - 1; while (top >= 0 && !isN(top, c) && (grid.rows[top][c] ?? '').trim() === '') top--;
    let start = top; while (start - 1 >= 0 && isN(start - 1, c)) start--;
    if (top >= 0 && isN(top, c)) { setCell(r, c, `=SUM(${cellRef(start, c)}:${cellRef(top, c)})`); say(`${cellRef(r, c)} adds up ${cellRef(start, c)}:${cellRef(top, c)}.`); return; }
    let right = c - 1; while (right >= 0 && !isN(r, right)) right--;
    let left = right; while (left - 1 >= 0 && isN(r, left - 1)) left--;
    if (right >= 0) { setCell(r, c, `=SUM(${cellRef(r, left)}:${cellRef(r, right)})`); say(`${cellRef(r, c)} adds up ${cellRef(r, left)}:${cellRef(r, right)}.`); return; }
    say('No figures above or to the left to add up. Select the cells to add, then click Σ Sum.');
  };
  const rowAt = (below: boolean) => (s ? (below ? s.r1 + 1 : s.r0) : grid.rows.length);
  const colAt = (right: boolean) => (s ? (right ? s.c1 + 1 : s.c0) : grid.headers.length);
  const insRow = (below: boolean) => { const at = rowAt(below); onChange(gridInsertRow(grid, at)); setSel({ r0: at, c0: s?.c0 ?? 0, r1: at, c1: s?.c0 ?? 0 }); };
  const insCol = (right: boolean) => { const at = colAt(right); onChange(gridInsertCol(grid, at, `Column ${colName(at)}`)); setSel({ r0: s?.r0 ?? 0, c0: at, r1: s?.r0 ?? 0, c1: at }); };
  const delRows = () => { if (!s) return say('Select a cell in the rows to delete.'); onChange(gridDeleteRows(grid, s.r0, s.r1)); setSel(null); };
  const delCols = () => { if (!s) return say('Select a cell in the columns to delete.'); if (s.c1 - s.c0 + 1 >= grid.headers.length) return say('A table needs at least one column.'); onChange(gridDeleteCols(grid, s.c0, s.c1)); setSel(null); };
  const clear = () => { if (!s) return; onChange({ ...grid, rows: grid.rows.map((row, r) => row.map((v, c) => (inSel(r, c) ? '' : v))) }); };
  const selCount = s ? (s.r1 - s.r0 + 1) * (s.c1 - s.c0 + 1) : 0;
  const selSum = s ? grid.rows.flatMap((row, r) => row.map((_, c) => (inSel(r, c) && typeof vals[r][c] === 'number' ? (vals[r][c] as number) : 0))).reduce((a, b) => a + b, 0) : 0;
  const one = s && selCount === 1 ? grid.rows[s.r0]?.[s.c0] ?? '' : null;

  const multi = !!s && selCount > 1;
  const selTsv = () => {
    const ev = evalGrid(grid);
    return ev.rows.slice(s!.r0, s!.r1 + 1).map((row) => row.slice(s!.c0, s!.c1 + 1).join('\t')).join('\n');
  };
  // Keyboard on several selected cells: Delete/Backspace clears them, Ctrl+C / Ctrl+X copy or cut them.
  const onKey = (e: React.KeyboardEvent) => {
    if (!multi) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); clear(); say(`Cleared ${rangeText(s!)}.`); }
  };
  const onCopy = (e: React.ClipboardEvent) => { if (!multi) return; e.preventDefault(); e.clipboardData.setData('text/plain', selTsv()); say(`Copied ${rangeText(s!)}.`); };
  const onCut = (e: React.ClipboardEvent) => { if (!multi) return; e.preventDefault(); e.clipboardData.setData('text/plain', selTsv()); clear(); say(`Cut ${rangeText(s!)}.`); };
  // Ctrl+V with a cell selected pastes into the sheet from that cell, adding rows and columns as needed.
  // One value pasted onto several selected cells fills them all.
  const onPasteCells = (e: React.ClipboardEvent) => {
    if (!s) return;
    const text = e.clipboardData.getData('text/plain').replace(/\r?\n$/, '');
    const block = text.split(/\r?\n/).map((l) => l.split('\t'));
    const single = block.length === 1 && block[0].length === 1;
    if (single && !multi) return; // normal typing paste into the cell
    e.preventDefault(); e.stopPropagation();
    let g = { headers: [...grid.headers], rows: grid.rows.map((r) => [...r]) };
    if (single) {
      g.rows = g.rows.map((row, r) => row.map((v, c) => (inSel(r, c) ? block[0][0] : v)));
      onChange(g); say(`Filled ${rangeText(s)}.`); return;
    }
    const needCols = s.c0 + Math.max(...block.map((r) => r.length));
    while (g.headers.length < needCols) g = gridInsertCol(g, g.headers.length, `Column ${colName(g.headers.length)}`);
    while (g.rows.length < s.r0 + block.length) g = gridInsertRow(g, g.rows.length);
    block.forEach((line, i) => line.forEach((v, j) => { g.rows[s.r0 + i][s.c0 + j] = v; }));
    onChange(g);
    setSel({ r0: s.r0, c0: s.c0, r1: s.r0 + block.length - 1, c1: s.c0 + Math.max(...block.map((r) => r.length)) - 1 });
    say(`Pasted ${block.length} × ${Math.max(...block.map((r) => r.length))} cells at ${cellRef(s.r0, s.c0)}.`);
  };

  return (
    <div className="sheet" onKeyDown={onKey} onCopy={onCopy} onCut={onCut} onPaste={onPasteCells}>
      <div className="sheet-tools" role="toolbar" aria-label="Table tools">
        <button className="btn sm ghost" onClick={() => insRow(false)}>Row above</button>
        <button className="btn sm ghost" onClick={() => insRow(true)}>Row below</button>
        <button className="btn sm ghost" onClick={delRows} disabled={!s}>Delete row{s && s.r1 > s.r0 ? 's' : ''}</button>
        <span className="sheet-sep" />
        <button className="btn sm ghost" onClick={() => insCol(false)}>Column left</button>
        <button className="btn sm ghost" onClick={() => insCol(true)}>Column right</button>
        <button className="btn sm ghost" onClick={delCols} disabled={!s}>Delete column{s && s.c1 > s.c0 ? 's' : ''}</button>
        <span className="sheet-sep" />
        <button className="btn sm ghost" onClick={clear} disabled={!s}>Clear cells</button>
        <button className={`btn sm ${pick ? 'primary' : ''}`} onClick={pick ? () => { setPick(null); setMsg(''); } : sum} title="Add up the selected cells">Σ Sum{pick ? ' — cancel' : ''}</button>
      </div>
      <div className={`sheet-bar ${pick ? 'picking' : ''}`}>
        {msg ? <span>{msg}</span> : s ? (
          <span><b>{rangeText(s)}</b>{one !== null ? <> · {isFormula(one) ? <code>{one}</code> : one || 'empty'}</> : <> · {selCount} cells{selSum ? <> · sum {fmtUGX(selSum)}</> : null}</>}</span>
        ) : <span className="muted">Click a cell to select it; drag or Shift+click to select several. Delete clears, Ctrl+C / Ctrl+X / Ctrl+V copy, cut and paste. Type = for a formula, e.g. =SUM(B1:B5).</span>}
      </div>
      <div className="table-scroll">
        <table className={`edit-table grid-table sheet-table ${pick ? 'picking' : ''}`}>
          <thead>
            <tr className="sheet-letters">
              <th className="sheet-corner" />
              {grid.headers.map((_, c) => (
                <th key={c} className={s && c >= s.c0 && c <= s.c1 ? 'on' : ''}
                  onMouseDown={(e) => { e.preventDefault(); setSel({ r0: 0, c0: c, r1: Math.max(0, grid.rows.length - 1), c1: e.shiftKey && sel ? sel.c0 : c }); }}>{colName(c)}</th>
              ))}
            </tr>
            <tr>
              <th className="sheet-num" />
              {grid.headers.map((h, c) => (
                <th key={c} className={num[c] ? 'num' : ''}>
                  <input className="cell head" aria-label={`Column ${colName(c)} heading`} value={h} onChange={(e) => setHead(c, e.target.value)} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row, r) => (
              <tr key={r}>
                <th className={`sheet-num ${s && r >= s.r0 && r <= s.r1 ? 'on' : ''}`}
                  onMouseDown={(e) => { e.preventDefault(); setSel({ r0: e.shiftKey && sel ? sel.r0 : r, c0: 0, r1: r, c1: grid.headers.length - 1 }); }}>{r + 1}</th>
                {row.map((v, c) => (
                  <td key={c} className={inSel(r, c) ? 'sel' : ''} onMouseDown={(e) => down(r, c, e)} onMouseEnter={() => enter(r, c)}>
                    <SheetCell raw={v} shown={shownGrid.rows[r][c]} num={num[c]} onChange={(x) => setCell(r, c, x)} label={`Cell ${cellRef(r, c)}`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {auto && (
            <tfoot><tr><th className="sheet-num" />{tot.map((t, c) => <td key={c} className={t !== null ? 'num' : ''}><b>{t !== null ? fmtUGX(t) : c === totalLabelCol(grid) ? 'TOTAL' : ''}</b></td>)}</tr></tfoot>
          )}
        </table>
      </div>
      {totals && <div className="muted small">{auto ? 'A total row is added automatically. Add your own Total row or a Σ Sum to control totals yourself.' : 'Totals are yours: the automatic total row is off because the table has its own total or formula.'}</div>}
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
