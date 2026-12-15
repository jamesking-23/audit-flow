// In-app confirmation box, used instead of window.confirm. On Windows, Electron's native confirm/alert
// leaves the page unable to take keyboard focus afterwards (clicked boxes show no cursor until the
// window is switched away from and back), so the app never uses them.
import { useEffect, useRef, useState } from 'react';

interface Req { message: string; ok: string; danger: boolean; resolve: (v: boolean) => void }
let show: ((r: Req) => void) | null = null;

/** Ask a yes/no question. Resolves true for the OK button, false for Cancel, Esc or a click outside. */
export function ask(message: string, opts: { ok?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const r = { message, ok: opts.ok ?? 'OK', danger: !!opts.danger, resolve };
    if (show) show(r); else resolve(true);
  });
}

export function ConfirmHost() {
  const [req, setReq] = useState<Req | null>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);
  useEffect(() => { show = (r) => { back.current = document.activeElement; setReq(r); }; return () => { show = null; }; }, []);
  useEffect(() => { if (req) okRef.current?.focus(); }, [req]);
  if (!req) return null;
  const done = (v: boolean) => {
    setReq(null);
    req.resolve(v);
    const el = back.current as HTMLElement | null;
    if (el && document.contains(el) && typeof el.focus === 'function') setTimeout(() => el.focus(), 0);
  };
  return (
    <div className="modal-backdrop confirm-back" onMouseDown={(e) => { if (e.target === e.currentTarget) done(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); done(false); } }}>
      <div className="confirm-box" role="alertdialog" aria-modal="true" aria-label="Please confirm">
        <p>{req.message}</p>
        <div className="row confirm-actions">
          <button className="btn" onClick={() => done(false)}>Cancel</button>
          <button ref={okRef} className={`btn ${req.danger ? 'danger' : 'primary'}`} onClick={() => done(true)}>{req.ok}</button>
        </div>
      </div>
    </div>
  );
}
