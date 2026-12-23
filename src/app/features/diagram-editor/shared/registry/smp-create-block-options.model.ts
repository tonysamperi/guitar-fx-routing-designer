import { SmpSignalModes } from '../diagram/smp-types';

export interface SmpCreateBlockOptions {
  id?: string;
  label?: string;
  model?: string;
  notes?: string;
  signal?: SmpSignalModes;
  bypassed?: boolean;
}
