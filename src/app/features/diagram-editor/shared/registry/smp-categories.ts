import { SmpSignalModes } from '../diagram/smp-types';
import { SmpBlockCategories, SmpCategoryMeta } from './smp-types';

export const SMP_CATEGORY_META: Record<SmpBlockCategories, SmpCategoryMeta> = {
  [SmpBlockCategories.Amp]: { abbr: 'AMP', color: '#ef4444', label: 'Amp' },
  [SmpBlockCategories.Cab]: { abbr: 'CAB', color: '#f97316', label: 'Cab' },
  [SmpBlockCategories.Combo]: { abbr: 'CMB', color: '#FF5A4E', label: 'Combo' },
  [SmpBlockCategories.Delay]: { abbr: 'DLY', color: '#A98BFF', label: 'Delay' },
  [SmpBlockCategories.Distortion]: { abbr: 'DST', color: '#FF8A1F', label: 'Distortion' },
  [SmpBlockCategories.Dynamics]: { abbr: 'DYN', color: '#FFD23F', label: 'Dynamics' },
  [SmpBlockCategories.Eq]: { abbr: 'EQ', color: '#facc15', label: 'EQ' },
  [SmpBlockCategories.Filter]: { abbr: 'FLT', color: '#c084fc', label: 'Filter' },
  [SmpBlockCategories.Input]: { abbr: 'IN', color: '#34d399', label: 'Input' },
  [SmpBlockCategories.Ir]: { abbr: 'IR', color: '#fdba74', label: 'Impulse Response' },
  [SmpBlockCategories.Looper]: { abbr: 'LOP', color: '#f43f5e', label: 'Looper' },
  [SmpBlockCategories.Modulation]: { abbr: 'MOD', color: '#60a5fa', label: 'Modulation' },
  [SmpBlockCategories.MultiFx]: { abbr: 'MFX', color: '#4DA3FF', label: 'Multi FX' },
  [SmpBlockCategories.None]: { abbr: '---', color: '#475569', label: 'None' },
  [SmpBlockCategories.Output]: { abbr: 'OUT', color: '#e879f9', label: 'Output' },
  [SmpBlockCategories.PitchSynth]: { abbr: 'PIT', color: '#22d3ee', label: 'Pitch/Synth' },
  [SmpBlockCategories.Preamp]: { abbr: 'PRE', color: '#fb7185', label: 'Preamp' },
  [SmpBlockCategories.Reverb]: { abbr: 'RVB', color: '#A98BFF', label: 'Reverb' },
  [SmpBlockCategories.Routing]: { abbr: 'RTE', color: '#f59e0b', label: 'Routing' },
  [SmpBlockCategories.SendReturn]: { abbr: 'S/R', color: '#84cc16', label: 'Send/Return' },
  [SmpBlockCategories.VolumePan]: { abbr: 'VOL', color: '#cbd5e1', label: 'Volume/Pan' },
  [SmpBlockCategories.Wah]: { abbr: 'WAH', color: '#ff9eb5', label: 'Wah' },
};

/** Signal kind tint, used for the stereo badge. */
export const SMP_SIGNAL_COLORS: Record<SmpSignalModes, string> = {
  [SmpSignalModes.Mono]: '#6A6259',
  [SmpSignalModes.Stereo]: '#2340FF',
};
