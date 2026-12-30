// Griglia 24x24, area utile 2..22. Rendering: fill="none", stroke="currentColor",
// stroke-width="1.75", stroke-linecap="round", stroke-linejoin="round".
const circle = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const smpIconAssets: Readonly<Record<string, string>> = {
  'block-amp': '/figma-icons/smp-block-icons.svg#block-amp',
  'block-cab': '/figma-icons/smp-block-icons.svg#block-cab',
  'block-combo': '/figma-icons/smp-block-icons.svg#block-combo',
  'block-delay': '/figma-icons/smp-block-icons.svg#block-delay',
  'block-distortion': '/figma-icons/smp-block-icons.svg#block-distortion',
  'block-dynamics': '/figma-icons/smp-block-icons.svg#block-dynamics',
  'block-eq': '/figma-icons/smp-block-icons.svg#block-eq',
  'block-filter': '/figma-icons/smp-block-icons.svg#block-filter',
  'block-impulse-response': '/figma-icons/smp-block-icons.svg#block-impulse-response',
  'block-looper': '/figma-icons/smp-block-icons.svg#block-looper',
  'block-merge': '/figma-icons/smp-block-icons.svg#block-merge',
  'block-modulation': '/figma-icons/smp-block-icons.svg#block-modulation',
  'block-multi-fx': '/figma-icons/smp-block-icons.svg#block-multi-fx',
  'block-none': '/figma-icons/smp-block-icons.svg#block-none',
  'block-pitch-synth': '/figma-icons/smp-block-icons.svg#block-pitch-synth',
  'block-preamp': '/figma-icons/smp-block-icons.svg#block-preamp',
  'block-reverb': '/figma-icons/smp-block-icons.svg#block-reverb',
  'block-send-return': '/figma-icons/smp-block-icons.svg#block-send-return',
  'block-split-ab': '/figma-icons/smp-block-icons.svg#block-split-ab',
  'block-split-crossover': '/figma-icons/smp-block-icons.svg#block-split-crossover',
  'block-split-dynamic': '/figma-icons/smp-block-icons.svg#block-split-dynamic',
  'block-split-y': '/figma-icons/smp-block-icons.svg#block-split-y',
  'block-stereo-y': '/figma-icons/smp-block-icons.svg#block-stereo-y',
  'block-volume-pan': '/figma-icons/smp-block-icons.svg#block-volume-pan',
  'block-wah': '/figma-icons/smp-block-icons.svg#block-wah',
  'input-guitar': '/figma-icons/smp-io-icons.svg#input-guitar',
  'input-line-aux': '/figma-icons/smp-io-icons.svg#input-line-aux',
  'input-mic': '/figma-icons/smp-io-icons.svg#input-mic',
  'input-multi': '/figma-icons/smp-io-icons.svg#input-multi',
  'input-none': '/figma-icons/smp-io-icons.svg#input-none',
  'input-path': '/figma-icons/smp-io-icons.svg#input-path',
  'input-return-mono': '/figma-icons/smp-io-icons.svg#input-return-mono',
  'input-return-stereo': '/figma-icons/smp-io-icons.svg#input-return-stereo',
  'input-usb': '/figma-icons/smp-io-icons.svg#input-usb',
  'input-xlr': '/figma-icons/smp-io-icons.svg#input-xlr',
  'output-multi': '/figma-icons/smp-io-icons.svg#output-multi',
  'output-none': '/figma-icons/smp-io-icons.svg#output-none',
  'output-path': '/figma-icons/smp-io-icons.svg#output-path',
  'output-phones': '/figma-icons/smp-io-icons.svg#output-phones',
  'output-quarter-inch': '/figma-icons/smp-io-icons.svg#output-quarter-inch',
  'output-send-mono': '/figma-icons/smp-io-icons.svg#output-send-mono',
  'output-send-stereo': '/figma-icons/smp-io-icons.svg#output-send-stereo',
  'output-usb': '/figma-icons/smp-io-icons.svg#output-usb',
  'output-xlr': '/figma-icons/smp-io-icons.svg#output-xlr',
};

const smpIcons: Readonly<Record<string, readonly string[]>> = {
  amp: ['M9 7V5h6v2', 'M2 7h20v12H2z', 'M2 11.5h20', circle(6, 9.3, .4), circle(10, 9.3, .4), circle(14, 9.3, .4), circle(18, 9.3, .4), 'M5 15.5h14'],
  aux: ['M11 6l1-3 1 3v5h-2z', 'M11 8.5h2', 'M8 11h8v7H8z', 'M12 18v3'],
  cab: ['M4 3h16v18H4z', circle(12, 12, 5.5), circle(12, 12, 2)],
  clock: ['M4 4v16', 'M10 7v10', 'M15.5 9.5v5', 'M20.5 11.5v1'],
  digital: ['M2 17h4V7h4v6h4V5h4v12h4'],
  dynamics: ['M3 4l7 5', 'M3 20l7-5', 'M10 9h11', 'M10 15h11', 'M6 12h15'],
  eq: ['M5 3v5', 'M5 13v8', 'M12 3v11', 'M12 19v2', 'M19 3v2', 'M19 10v11', circle(5, 10.5, 2.5), circle(12, 16.5, 2.5), circle(19, 7.5, 2.5)],
  filter: ['M2 17h5c4 0 4-11 7-11s2 13 8 13'],
  guitar: ['M11.5 12.500L18 6', 'M17 5l2-2.5c1.500-.500 3 1 2.5 2.500L19 7z', 'M11.500 12.500c-1-1-1.5-3-3-3s-1 2.5-2.5 3.5-4 1-4 4 2.5 5 5 5 3-2.5 4-4 3.5-1 3.5-2.5-2-2-3-3z', 'M6 16l2 2'],
  ir: ['M2 12h2', 'M6 3v18', 'M9.500 7v10', 'M13 9v6', 'M16.500 10.500v3', 'M20 11.500v1'],
  jack: ['M2 12h4', 'M6 8.500h7v7H6z', 'M13 10h6l3 2-3 2h-6', 'M17 10v4'],
  link: ['M10 8H7a4 4 0 0 0 0 8h3', 'M14 8h3a4 4 0 0 1 0 8h-3', 'M8 12h8'],
  looper: ['M7 6h10a5 6 0 0 1 0 12H7A5 6 0 0 1 7 6z', 'M11 3l3 3-3 3', 'M13 15l-3 3 3 3'],
  magnet: ['M4 3v9a8 8 0 0 0 16 0V3h-5v9a3 3 0 0 1-6 0V3z', 'M4 7h5', 'M15 7h5'],
  mic: ['M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', 'M5.500 11a6.500 6.5 0 0 0 13 0', 'M12 17.500V21', 'M8 21h8'],
  multi: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M14 14h7v7h-7z'],
  merge: ['M3 6h4c5 0 5 6 10 6h4', 'M3 18h4c5 0 5-6 10-6', 'M18 9l3 3-3 3'],
  note: ['M9 17.500V5l11-2v12.500', 'M9 9l11-2', circle(6, 17.5, 3), circle(17, 15.5, 3)],
  path: [circle(4.5, 12, 2.5), 'M7 12h3', 'M10 9h5v6h-5z', 'M15 12h6', 'M18 9l3 3-3 3'],
  pedal: ['M6 2h12v20H6z', circle(9.5, 6, 1), circle(14.5, 6, 1), 'M11 10h2', 'M9 15h6v4H9z'],
  preamp: ['M8 16V8a4 5 0 0 1 8 0v8z', 'M6 16h12v3H6z', 'M9 19v3', 'M15 19v3', 'M10.500 12l1.500-3 1.5 3'],
  reverb: [circle(5, 12, 1.5), 'M9.500 8a6 6 0 0 1 0 8', 'M13.500 5a10 10 0 0 1 0 14', 'M17.500 2.500a14 14 0 0 1 0 19'],
  return: ['M14 4h6v16h-6', 'M15 12H3', 'M7 8l-4 4 4 4'],
  send: ['M10 4H4v16h6', 'M9 12h12', 'M17 8l4 4-4 4'],
  sendreturn: ['M3 8h16', 'M15 4l4 4-4 4', 'M21 16H5', 'M9 12l-4 4 4 4'],
  split: ['M3 12h4c5 0 5-6 10-6h4', 'M7 12c5 0 5 6 10 6h4', 'M18 3l3 3-3 3', 'M18 15l3 3-3 3'],
  usb: ['M12 4v15', 'M9 7l3-4 3 4', circle(12, 20, 2), 'M12 16l-6-3v-2', circle(6, 9, 1.5), 'M12 13l6-3V9', 'M16.500 6h3v3h-3z'],
  volume: ['M2 19h20', 'M2 19L22 5v14', 'M14 14v2', 'M18 12v4'],
  wah: ['M2 17l18-9 2 4-18 9z', 'M2 21h20', 'M13 17v4', 'M4 9c2-6 4-6 6-3s3 2 4-1'],
  wave: ['M2 12c1.700-9 8.3-9 10 0s8.300 9 10 0'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  xlr: [circle(12, 12, 10), 'M10 2.500v2h4v-2', circle(7.5, 11, 1.2), circle(16.5, 11, 1.2), circle(12, 16.5, 1.2)],
};

export class SmpIconRegistry {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  static iconAsset(key: string): string | undefined {
    return smpIconAssets[key];
  }

  static iconPaths(key: string): readonly string[] {
    return smpIcons[key] ?? smpIcons['x'];
  }
}
