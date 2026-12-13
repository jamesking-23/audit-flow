// Section 2.3 Key Observations editor: pick an observation, then tap one or more causes, risks and actions.
import { useEffect, useRef, useState } from 'react';
import type { Audit, KeyObservation } from '../model';
import { newKeyObservation, findingsView } from '../model';
import { KEY_OBSERVATIONS, findKeyObs } from '../data/keyObservations';
import { Area } from './ui';
import { Icon } from './Icon';

type Upd = (fn: (a: Audit) => Audit) => void;
const CUSTOM = '__custom__';

export function KeyObservationsEditor({ audit, update, openFinding }: { audit: Audit; update: Upd; openFinding: (id: string) => void }) {
  const list = audit.keyObservations ?? [];
  const setList = (next: KeyObservation[]) => update((a) => ({ ...a, keyObservations: next }));
  const patch = (id: string, p: Partial<KeyObservation>) => setList(list.map((k) => (k.id === id ? { ...k, ...p } : k)));
  const add = () => setList([...list, newKeyObservation()]);
  const remove = (id: string, n: number) => {
    if (!window.confirm(`Delete key observation ${n}? Its Section 5 finding is deleted too.`)) return;
    update((a) => ({ ...a, keyObservations: (a.keyObservations ?? []).filter((x) => x.id !== id), findings: a.findings.filter((f) => f.id !== id) }));
  };
  const needs = Object.fromEntries(findingsView(audit).map((f) => [f.id, f.needs.length]));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list]; [n[i], n[j]] = [n[j], n[i]]; setList(n);
  };

  return (
    <div className="kobs">
      {list.length === 0 && (
        <p className="muted">Enter each issue here once. Section 5 then fills itself with the detailed finding, adding the audit area, risk rating, owner and due date.</p>
      )}
      {list.map((k, i) => (
        <div key={k.id} className="card kob">
          <div className="row">
            <span className="kob-no">{i + 1}.</span>
            <TitlePick value={k.title} onChange={(title) => patch(k.id, { title })} />
            <button className="icon-btn" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><Icon name="up" size={16} /></button>
            <button className="icon-btn" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><Icon name="down" size={16} /></button>
            <button className="icon-btn" aria-label="Delete observation" onClick={() => remove(k.id, i + 1)}><Icon name="trash" size={16} /></button>
          </div>
          <label className="field"><span className="field-label">Condition</span>
            <Area rows={2} value={k.condition} onChange={(condition) => patch(k.id, { condition })} placeholder="What was observed" />
          </label>
          <MultiPick label="Cause" options={findKeyObs(k.title)?.causes ?? []} value={k.causes} onChange={(causes) => patch(k.id, { causes })} />
          <MultiPick label="Risk" options={findKeyObs(k.title)?.risks ?? []} value={k.risks} onChange={(risks) => patch(k.id, { risks })} />
          <MultiPick label="Action required" options={findKeyObs(k.title)?.actions ?? []} value={k.actions} onChange={(actions) => patch(k.id, { actions })} />
          <div className="row">
            <button className="btn ghost sm" onClick={() => openFinding(k.id)}><Icon name="table" size={15} />Section 5 detail · F{String(i + 1).padStart(3, '0')}</button>
            {needs[k.id] > 0 && <span className="needs-note">{needs[k.id]} item{needs[k.id] > 1 ? 's' : ''} to type in Section 5</span>}
          </div>
        </div>
      ))}
      <div className="row">
        <button className="btn primary" onClick={add}><Icon name="new" size={16} color="#fff" />Add key observation</button>
      </div>
    </div>
  );
}

/** Observation title: the standard list, with Custom at the bottom for typing your own. */
function TitlePick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const known = !!findKeyObs(value);
  const [typing, setTyping] = useState(!known && value !== '');
  return (
    <div className="kob-title grow">
      <select className="input" aria-label="Key observation" value={typing ? CUSTOM : known ? findKeyObs(value)!.title : ''}
        onChange={(e) => {
          if (e.target.value === CUSTOM) { setTyping(true); onChange(''); }
          else { setTyping(false); onChange(e.target.value); }
        }}>
        <option value="">Select a key observation…</option>
        {KEY_OBSERVATIONS.map((k) => <option key={k.title} value={k.title}>{k.title}</option>)}
        <option value={CUSTOM}>Custom — type my own</option>
      </select>
      {typing && <input className="input" autoFocus placeholder="Type the key observation" value={value} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

/** Tap one or more items from a drop-down; "Custom" at the bottom adds your own wording. */
export function MultiPick({ label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const [typing, setTyping] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setTyping(false); } };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setTyping(false); } };
    document.addEventListener('mousedown', close, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close, true); document.removeEventListener('keydown', esc); };
  }, [open]);
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  const addCustom = () => {
    const t = custom.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setCustom(''); setTyping(false);
  };
  const extras = value.filter((v) => !options.includes(v));
  return (
    <div className="field multipick" ref={ref}>
      <span className="field-label">{label}{value.length > 1 ? ` (${value.length})` : ''}</span>
      <div className="mp-anchor">
      <button className="input mp-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="grow">{value.length ? `${value.length} selected` : `Select ${label.toLowerCase()}…`}</span>
        <span className="muted">▾</span>
      </button>
      {open && (
        <div className="mp-panel" role="listbox" aria-multiselectable="true">
          {options.length === 0 && <div className="muted small mp-empty">Pick a standard key observation to see its suggestions, or add your own below.</div>}
          {[...options, ...extras].map((o) => (
            <label key={o} className={`mp-option ${value.includes(o) ? 'on' : ''}`}>
              <input type="checkbox" checked={value.includes(o)} onChange={() => toggle(o)} />
              <span>{o}{!options.includes(o) && <em className="muted"> (custom)</em>}</span>
            </label>
          ))}
          {typing ? (
            <div className="mp-custom">
              <textarea className="input" rows={2} autoFocus placeholder={`Type your own ${label.toLowerCase()}`} value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addCustom(); } }} />
              <div className="row"><button className="btn sm primary" onClick={addCustom} disabled={!custom.trim()}>Add</button><button className="btn sm" onClick={() => { setTyping(false); setCustom(''); }}>Cancel</button></div>
            </div>
          ) : (
            <button className="mp-option mp-add" onClick={() => setTyping(true)}><Icon name="new" size={16} />Custom — type my own</button>
          )}
          <div className="mp-foot"><span className="muted small">{value.length} selected</span><button className="btn sm primary" onClick={() => { setOpen(false); setTyping(false); }}>Done</button></div>
        </div>
      )}
      </div>
      {value.length > 0 && (
        <ul className="mp-chosen">
          {value.map((v, i) => (
            <li key={v}>
              <span className="grow">{v}</span>
              <button className="icon-btn" aria-label="Move up" disabled={i === 0} onClick={() => { const n = [...value]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}><Icon name="up" size={13} /></button>
              <button className="icon-btn" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => onChange(value.filter((x) => x !== v))}><Icon name="close" size={13} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
