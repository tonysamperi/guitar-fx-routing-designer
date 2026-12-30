import { SmpSignalModes } from '../diagram/smp-signal-modes.enum';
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
  inp('none', 'None', 'input-none', mono),
  inp('multi', 'Multi', 'input-multi', stereo),
  inp('guitar', 'Guitar', 'input-guitar', mono, ['instrument']),
  inp('aux', 'Aux', 'input-line-aux', stereo),
  inp('mic', 'Mic', 'input-mic', mono, ['microphone', 'xlr']),
  inp('xlr', 'XLR', 'input-xlr', mono),
  inp('return-1', 'Return 1', 'input-return-mono', mono, ['fx loop']),
  inp('return-2', 'Return 2', 'input-return-mono', mono, ['fx loop']),
  inp('return-3', 'Return 3', 'input-return-mono', mono, ['fx loop']),
  inp('return-4', 'Return 4', 'input-return-mono', mono, ['fx loop']),
  inp('return-1-2', 'Return 1/2', 'input-return-stereo', stereo, ['fx loop']),
  inp('return-3-4', 'Return 3/4', 'input-return-stereo', stereo, ['fx loop']),
  inp('path', 'Path', 'input-path', stereo),
  inp('usb-3-4', 'USB 3/4', 'input-usb', stereo, ['daw']),
  inp('usb-5-6', 'USB 5/6', 'input-usb', stereo, ['daw']),
  inp('usb-7-8', 'USB 7/8', 'input-usb', stereo, ['daw']),

  // ---- Processing
  fx('none', SmpBlockCategories.None, 'None', 'block-none', mono, ['clear', 'empty', 'remove']),
  fx('distortion', SmpBlockCategories.Distortion, 'Distortion', 'block-distortion', mono, ['overdrive', 'fuzz', 'drive', 'boost']),
  fx('dynamics', SmpBlockCategories.Dynamics, 'Dynamics', 'block-dynamics', mono, ['compressor', 'gate', 'limiter']),
  fx('eq', SmpBlockCategories.Eq, 'EQ', 'block-eq', mono, ['equalizer', 'graphic', 'parametric']),
  fx('modulation', SmpBlockCategories.Modulation, 'Modulation', 'block-modulation', stereo, ['chorus', 'flanger', 'phaser', 'tremolo', 'vibrato']),
  fx('delay', SmpBlockCategories.Delay, 'Delay', 'block-delay', stereo, ['echo', 'tape', 'digital']),
  fx('reverb', SmpBlockCategories.Reverb, 'Reverb', 'block-reverb', stereo, ['hall', 'plate', 'spring', 'room']),
  fx('pitch-synth', SmpBlockCategories.PitchSynth, 'Pitch/Synth', 'block-pitch-synth', mono, ['octave', 'harmony', 'whammy']),
  fx('filter', SmpBlockCategories.Filter, 'Filter', 'block-filter', mono, ['envelope', 'auto-wah']),
  fx('wah', SmpBlockCategories.Wah, 'Wah', 'block-wah', mono, ['cry baby']),
  fx('amp', SmpBlockCategories.Amp, 'Amp', 'block-amp', mono, ['head']),
  fx('combo', SmpBlockCategories.Combo, 'Combo', 'block-combo', mono, ['amplifier']),
  fx('preamp', SmpBlockCategories.Preamp, 'Preamp', 'block-preamp', mono),
  fx('cab', SmpBlockCategories.Cab, 'Cab', 'block-cab', mono, ['cabinet', 'speaker']),
  fx('ir', SmpBlockCategories.Ir, 'Impulse Response', 'block-impulse-response', mono, ['ir', 'cab']),
  fx('volume-pan', SmpBlockCategories.VolumePan, 'Volume/Pan', 'block-volume-pan', stereo, ['gain', 'pan', 'level']),
  fx('send-return', SmpBlockCategories.SendReturn, 'Send/Return', 'block-send-return', mono, ['fx loop', 'external', '4cm']),
  fx('looper', SmpBlockCategories.Looper, 'Looper', 'block-looper', stereo, ['loop', 'record']),
  fx('multi-fx', SmpBlockCategories.MultiFx, 'Multi FX', 'block-multi-fx', stereo, ['multi-effects']),

  // ---- Routing (split / merge are graph nodes, not blocks: handled by the store)
  fx('split-y', SmpBlockCategories.Routing, 'Split Y', 'block-split-y', mono, ['split', 'parallel', 'branch']),
  fx('split-ab', SmpBlockCategories.Routing, 'Split A/B', 'block-split-ab', mono, ['split', 'parallel', 'branch']),
  fx('split-stereo-y', SmpBlockCategories.Routing, 'Stereo Y', 'block-stereo-y', stereo, ['split', 'stereo', 'parallel', 'branch']),
  fx('split-crossover', SmpBlockCategories.Routing, 'Split Crossover', 'block-split-crossover', mono, ['split', 'frequency']),
  fx('split-dynamic', SmpBlockCategories.Routing, 'Split Dynamic', 'block-split-dynamic', mono, ['split', 'dynamic']),
  fx('merge', SmpBlockCategories.Routing, 'Merge', 'block-merge', mono, ['mix', 'join']),

  // ---- Outputs
  out('none', 'None', 'output-none', mono),
  out('multi', 'Multi', 'output-multi', stereo),
  out('path-2a', 'Path 2A', 'output-path', stereo),
  out('path-2b', 'Path 2B', 'output-path', stereo),
  out('path-2ab', 'Path 2A+B', 'output-path', stereo),
  out('quarter', '1/4"', 'output-quarter-inch', stereo, ['jack', 'amp', 'ts']),
  out('xlr', 'XLR', 'output-xlr', stereo, ['balanced', 'pa', 'mixer']),
  out('phones', 'Phones', 'output-phones', stereo, ['headphones']),
  out('send-1-2', 'Send 1/2', 'output-send-stereo', stereo, ['fx loop']),
  out('send-3-4', 'Send 3/4', 'output-send-stereo', stereo, ['fx loop']),
  out('usb-1-2', 'USB 1/2', 'output-usb', stereo, ['daw']),
  out('usb-3-4', 'USB 3/4', 'output-usb', stereo, ['daw']),
  out('usb-5-6', 'USB 5/6', 'output-usb', stereo, ['daw']),
];
