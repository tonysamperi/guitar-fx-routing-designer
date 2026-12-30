import { SmpSignalModes } from './smp-signal-modes.enum';

export interface SmpBlockInstance {
  bypassed: boolean;
  defId: string;
  id: string;
  label: string;
  model?: string;
  notes?: string;
  signal: SmpSignalModes;
  tag?: string;
}
