// Line icons (24×24, stroke) used across the ribbon, File panel and outline.
const P: Record<string, string> = {
  new: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z M14 3v5h5 M12 11v6 M9 14h6',
  open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  save: 'M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M7 3v5h8V3 M7 21v-7h10v7',
  copy: 'M8 8h12v12H8z M16 8V4H4v12h4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  update: 'M21 12a9 9 0 1 1-3-6.7 M21 4v5h-5',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v5 M12 8h.01',
  back: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M13 8l-4 4 4 4',
  paste: 'M9 3h6v3H9z M9 4.5H6v16.5h12V4.5h-3',
  grid: 'M4 4h16v16H4z M4 10h16 M4 15h16 M10 4v16',
  heading: 'M6 4v16 M18 4v16 M6 12h12',
  hash: 'M5 9h14 M5 15h14 M10 4 8 20 M16 4l-2 16',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  zoomIn: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5 M11 8v6 M8 11h6',
  zoomOut: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5 M8 11h6',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 21a2 2 0 0 1 2-2h13',
  crit: 'M8 3h8l5 5v8l-5 5H8l-5-5V8z M12 8v5 M12 16h.01',
  sig: 'M12 3l10 18H2z M12 10v4 M12 17h.01',
  mod: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v5 M12 16h.01',
  adv: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v5 M12 8h.01',
  clip: 'M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8',
  chat: 'M4 4h16v12H8l-4 4z M8 9h8 M8 12h5',
  undo: 'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  up: 'M12 19V5 M6 11l6-6 6 6',
  down: 'M12 5v14 M6 13l6 6 6-6',
  sigma: 'M18 5H6l6 7-6 7h12',
  rowAdd: 'M4 5h16v6H4z M12 14v6 M9 17h6',
  rowDel: 'M4 5h16v6H4z M9 17h6',
  scan: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5 M9 9v4 M13 9v4',
  contrast: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 3v18',
  pen: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
  print: 'M7 8V3h10v5 M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3 M7 13h10v8H7z',
  pdf: 'M14 3H6v18h12V7z M14 3v4h4 M9 13h6 M9 17h6',
  word: 'M14 3H6v18h12V7z M14 3v4h4 M8.5 12l1.5 5 2-4 2 4 1.5-5',
  export: 'M12 3v12 M7 10l5 5 5-5 M4 21h16',
  table: 'M4 4h16v16H4z M4 9h16 M9 9v11',
  check: 'M5 12l5 5L20 7',
  close: 'M6 6l12 12 M18 6L6 18',
  matrix: 'M4 4h16v16H4z M12 4v16 M4 12h16',
  sample: 'M4 19V5a2 2 0 0 1 2-2h8l6 6v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M9 13l2 2 4-4',
};

export function Icon({ name, size = 22, color = 'currentColor', stroke = 1.7 }: { name: string; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] ?? P.info} />
    </svg>
  );
}
