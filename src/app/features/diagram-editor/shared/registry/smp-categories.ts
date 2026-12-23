import { SmpSignalModes } from '../diagram/smp-types';
import { SmpBlockCategories, SmpCategoryMeta } from './smp-types';

export const SMP_CATEGORY_META: Record<SmpBlockCategories, SmpCategoryMeta> = {
  [SmpBlockCategories.Amp]: { color: '#ef4444', label: 'Amp' },
  [SmpBlockCategories.AmpCab]: { color: '#f87171', label: 'Amp+Cab' },
  [SmpBlockCategories.Cab]: { color: '#f97316', label: 'Cab' },
  [SmpBlockCategories.Delay]: { color: '#a78bfa', label: 'Delay' },
  [SmpBlockCategories.Distortion]: { color: '#a3e635', label: 'Distortion' },
  [SmpBlockCategories.Dynamics]: { color: '#2dd4bf', label: 'Dynamics' },
  [SmpBlockCategories.Eq]: { color: '#facc15', label: 'EQ' },
  [SmpBlockCategories.Filter]: { color: '#c084fc', label: 'Filter' },
  [SmpBlockCategories.Input]: { color: '#34d399', label: 'Input' },
  [SmpBlockCategories.Ir]: { color: '#fdba74', label: 'Impulse Response' },
  [SmpBlockCategories.Looper]: { color: '#f43f5e', label: 'Looper' },
  [SmpBlockCategories.Modulation]: { color: '#60a5fa', label: 'Modulation' },
  [SmpBlockCategories.None]: { color: '#475569', label: 'None' },
  [SmpBlockCategories.Output]: { color: '#e879f9', label: 'Output' },
  [SmpBlockCategories.PitchSynth]: { color: '#22d3ee', label: 'Pitch/Synth' },
  [SmpBlockCategories.Preamp]: { color: '#fb923c', label: 'Preamp' },
  [SmpBlockCategories.Reverb]: { color: '#818cf8', label: 'Reverb' },
  [SmpBlockCategories.Routing]: { color: '#e2e8f0', label: 'Routing' },
  [SmpBlockCategories.SendReturn]: { color: '#cbd5e1', label: 'Send/Return' },
  [SmpBlockCategories.VolumePan]: { color: '#94a3b8', label: 'Volume/Pan' },
  [SmpBlockCategories.Wah]: { color: '#fb7185', label: 'Wah' },
};

export const SMP_SIGNAL_COLORS: Record<SmpSignalModes, string> = {
  [SmpSignalModes.Mono]: '#94a3b8',
  [SmpSignalModes.Stereo]: '#38bdf8',
};
