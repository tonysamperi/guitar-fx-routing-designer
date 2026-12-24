import { SmpSignalModes } from '../diagram/smp-types';
import { SmpBlockCategories, SmpBlockDefinition, SmpBlockKinds } from './smp-types';

const { Mono: mono, Stereo: stereo } = SmpSignalModes;

function io(
  kind: SmpBlockKinds.Input | SmpBlockKinds.Output,
  slug: string,
  label: string,
  icon: string,
  defaultSignal: SmpSignalModes,
  keywords: string[] = [],
): SmpBlockDefinition {
  const input = kind === SmpBlockKinds.Input;
  return {
    category: input ? SmpBlockCategories.Input : SmpBlockCategories.Output,
    defaultSignal,
    icon,
    id: `${input ? 'in' : 'out'}:${slug}`,
    keywords,
    kind,
    label,
  };
}

const inp = (slug: string, label: string, icon: string, signal: SmpSignalModes, kw?: string[]): SmpBlockDefinition =>
  io(SmpBlockKinds.Input, slug, label, icon, signal, kw);
const out = (slug: string, label: string, icon: string, signal: SmpSignalModes, kw?: string[]): SmpBlockDefinition =>
  io(SmpBlockKinds.Output, slug, label, icon, signal, kw);

function fx(slug: string, category: SmpBlockCategories, label: string, icon: string, signal: SmpSignalModes, kw: string[] = []): SmpBlockDefinition {
  return { category, defaultSignal: signal, icon, id: `fx:${slug}`, keywords: kw, kind: SmpBlockKinds.Process, label };
}

/** Extensible block catalogue: add an entry here and an icon to the icon registry if needed. */
export const SMP_BLOCK_CATALOG: readonly SmpBlockDefinition[] = [
  // ---- Inputs
  inp('none', 'None', 'x', mono),
  inp('multi', 'Multi', 'multi', stereo),
  inp('guitar', 'Guitar', 'guitar', mono, ['instrument']),
  inp('aux', 'Aux', 'aux', stereo),
  inp('variax', 'Variax', 'guitar', mono),
  inp('variax-magnetics', 'Variax Magnetics', 'magnet', mono, ['pickup']),
  inp('mic', 'Mic', 'mic', mono, ['microphone', 'xlr']),
  inp('return-1', 'Return 1', 'return', mono, ['fx loop']),
  inp('return-2', 'Return 2', 'return', mono, ['fx loop']),
  inp('return-3', 'Return 3', 'return', mono, ['fx loop']),
  inp('return-4', 'Return 4', 'return', mono, ['fx loop']),
  inp('return-1-2', 'Return 1/2', 'return', stereo, ['fx loop']),
  inp('return-3-4', 'Return 3/4', 'return', stereo, ['fx loop']),
  inp('spdif', 'S/PDIF', 'digital', stereo, ['digital']),
  inp('usb-3-4', 'USB 3/4', 'usb', stereo, ['daw']),
  inp('usb-5-6', 'USB 5/6', 'usb', stereo, ['daw']),
  inp('usb-7-8', 'USB 7/8', 'usb', stereo, ['daw']),

  // ---- Processing
  fx('none', SmpBlockCategories.None, 'None', 'x', mono, ['clear', 'empty', 'remove']),
  fx('distortion', SmpBlockCategories.Distortion, 'Distortion', 'pedal', mono, ['overdrive', 'fuzz', 'drive', 'boost']),
  fx('dynamics', SmpBlockCategories.Dynamics, 'Dynamics', 'dynamics', mono, ['compressor', 'gate', 'limiter']),
  fx('eq', SmpBlockCategories.Eq, 'EQ', 'eq', mono, ['equalizer', 'graphic', 'parametric']),
  fx('modulation', SmpBlockCategories.Modulation, 'Modulation', 'wave', stereo, ['chorus', 'flanger', 'phaser', 'tremolo', 'vibrato']),
  fx('delay', SmpBlockCategories.Delay, 'Delay', 'clock', stereo, ['echo', 'tape', 'digital']),
  fx('reverb', SmpBlockCategories.Reverb, 'Reverb', 'reverb', stereo, ['hall', 'plate', 'spring', 'room']),
  fx('pitch-synth', SmpBlockCategories.PitchSynth, 'Pitch/Synth', 'note', mono, ['octave', 'harmony', 'whammy']),
  fx('filter', SmpBlockCategories.Filter, 'Filter', 'filter', mono, ['envelope', 'auto-wah']),
  fx('wah', SmpBlockCategories.Wah, 'Wah', 'wah', mono, ['cry baby']),
  fx('amp-cab', SmpBlockCategories.AmpCab, 'Amp+Cab', 'ampcab', mono, ['combo', 'amp and cab']),
  fx('amp', SmpBlockCategories.Amp, 'Amp', 'amp', mono, ['head']),
  fx('preamp', SmpBlockCategories.Preamp, 'Preamp', 'preamp', mono),
  fx('cab', SmpBlockCategories.Cab, 'Cab', 'cab', mono, ['cabinet', 'speaker']),
  fx('ir', SmpBlockCategories.Ir, 'Impulse Response', 'ir', mono, ['ir', 'cab']),
  fx('volume-pan', SmpBlockCategories.VolumePan, 'Volume/Pan', 'volume', stereo, ['gain', 'pan', 'level']),
  fx('send-return', SmpBlockCategories.SendReturn, 'Send/Return', 'sendreturn', mono, ['fx loop', 'external', '4cm']),
  fx('looper', SmpBlockCategories.Looper, 'Looper', 'looper', stereo, ['loop', 'record']),

  // ---- Routing (split / merge are graph nodes, not blocks: handled by the store)
  fx('split-y', SmpBlockCategories.Routing, 'Split Y', 'split', mono, ['split', 'parallel', 'branch']),
  fx('split-ab', SmpBlockCategories.Routing, 'Split A/B', 'split', mono, ['split', 'parallel', 'branch']),
  fx('split-stereo-y', SmpBlockCategories.Routing, 'Stereo Y', 'split', stereo, ['split', 'stereo', 'parallel', 'branch']),
  fx('split-crossover', SmpBlockCategories.Routing, 'Split Crossover', 'split', mono, ['split', 'frequency']),
  fx('split-dynamic', SmpBlockCategories.Routing, 'Split Dynamic', 'split', mono, ['split', 'dynamic']),
  fx('merge', SmpBlockCategories.Routing, 'Merge', 'merge', mono, ['mix', 'join']),

  // ---- Outputs
  out('multi', 'Multi', 'multi', stereo),
  out('path-2a', 'Path 2A', 'path', stereo),
  out('path-2b', 'Path 2B', 'path', stereo),
  out('path-2ab', 'Path 2A+B', 'path', stereo),
  out('quarter', '1/4"', 'jack', stereo, ['jack', 'amp', 'ts']),
  out('xlr', 'XLR', 'xlr', stereo, ['balanced', 'pa', 'mixer']),
  out('send-1-2', 'Send 1/2', 'send', stereo, ['fx loop']),
  out('send-3-4', 'Send 3/4', 'send', stereo, ['fx loop']),
  out('spdif', 'S/PDIF', 'digital', stereo, ['digital']),
  out('aes', 'AES/EBU', 'digital', stereo, ['digital']),
  out('l6link', 'L6 LINK', 'link', stereo, ['digital', 'link']),
  out('usb-1-2', 'USB 1/2', 'usb', stereo, ['daw']),
  out('usb-3-4', 'USB 3/4', 'usb', stereo, ['daw']),
  out('usb-5-6', 'USB 5/6', 'usb', stereo, ['daw']),
];
