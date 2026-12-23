/** Stroke icons on a 24x24 grid. Each entry is a list of SVG path data strings. */
export const SMP_ICONS: Readonly<Record<string, readonly string[]>> = {
  amp: ['M3 6h18v13H3z', 'M3 10h18', 'M7 8h.01', 'M10 8h.01', 'M13 8h.01', 'M6 13h12', 'M6 16h12'],
  ampcab: ['M2 8h11v10H2z', 'M5 11h5', 'M5 15h5', 'M15 6h7v14h-7z', 'M18.5 15.5a2 2 0 1 0 .01 0', 'M18.5 9h.01'],
  aux: ['M3 12h6', 'M9 8v8', 'M9 8h6l4 4-4 4H9'],
  cab: ['M5 3h14v18H5z', 'M12 16a4 4 0 1 0 .01 0', 'M12 7h.01'],
  clock: ['M12 3a9 9 0 1 0 .01 0', 'M12 7v5l3 2'],
  digital: ['M3 8h4v8H3z', 'M10 8h4v8h-4z', 'M17 8h4v8h-4z'],
  dynamics: ['M2 12h3l2-6 3 12 3-9 2 3h7'],
  eq: ['M6 4v16', 'M12 4v16', 'M18 4v16', 'M4 9h4', 'M10 15h4', 'M16 7h4'],
  filter: ['M3 5h18l-7 8v6l-4-2v-4z'],
  guitar: ['M14 4l6 6-2 2-6-6z', 'M12 8l-5.5 5.5a3.5 3.5 0 1 0 4 4L16 12'],
  ir: ['M3 18h18', 'M7 18V8', 'M11 18V4', 'M15 18v-9', 'M19 18v-4'],
  jack: ['M3 10h8l2 2-2 2H3z', 'M13 12h8'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  looper: ['M17 2l4 4-4 4', 'M3 11V9a3 3 0 0 1 3-3h15', 'M7 22l-4-4 4-4', 'M21 13v2a3 3 0 0 1-3 3H3'],
  magnet: ['M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z', 'M6 8h4', 'M14 8h4'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M6 11a6 6 0 0 0 12 0', 'M12 17v4', 'M9 21h6'],
  multi: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  merge: ['M4 6h7l4 6h5', 'M4 18h7l4-6'],
  note: ['M5 20V8l14-3v12', 'M5 20a2 2 0 1 0 .01 0', 'M19 17a2 2 0 1 0 .01 0'],
  path: ['M4 12h10', 'M10 8l4 4-4 4', 'M18 6v12'],
  pedal: ['M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M9 7h.01', 'M15 7h.01', 'M9 16a3 3 0 1 0 6 0 3 3 0 0 0-6 0'],
  preamp: ['M4 8h16v8H4z', 'M8 12h.01', 'M12 12h.01', 'M16 12h.01'],
  reverb: ['M5 12a7 7 0 0 1 14 0', 'M2 12a10 10 0 0 1 20 0', 'M8 12a4 4 0 0 1 8 0', 'M12 12h.01'],
  return: ['M4 12h12', 'M11 7l5 5-5 5', 'M20 4v16'],
  send: ['M4 12h13', 'M12 6l6 6-6 6'],
  sendreturn: ['M4 8h14', 'M15 5l3 3-3 3', 'M20 16H6', 'M9 13l-3 3 3 3'],
  split: ['M4 12h5l4-6h7', 'M9 12l4 6h7'],
  usb: ['M12 3v15', 'M12 18a1.8 1.8 0 1 0 .01 0', 'M12 11l-4-2.5', 'M7 7h2v2H7z', 'M12 8l4 2', 'M16 8.5a1 1 0 1 0 .01 0'],
  volume: ['M4 9v6h4l5 4V5L8 9z', 'M16 9a4 4 0 0 1 0 6', 'M19 6a8 8 0 0 1 0 12'],
  wah: ['M4 19L16 5l4 3-8 11z', 'M7 16l4 3'],
  wave: ['M2 12c2.5-8 5.5-8 8 0s5.5 8 8 0 4-4 4-4'],
  x: ['M5 5l14 14', 'M19 5L5 19'],
  xlr: ['M12 3a9 9 0 1 0 .01 0', 'M9 10h.01', 'M15 10h.01', 'M12 15h.01'],
};

export class SmpIconRegistry {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  static iconPaths(key: string): readonly string[] {
    return SMP_ICONS[key] ?? SMP_ICONS['x'];
  }
}
