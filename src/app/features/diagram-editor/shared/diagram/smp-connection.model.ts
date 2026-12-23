import { SmpLanes } from './smp-lanes.enum';
import { SmpSignalModes } from './smp-signal-modes.enum';

export interface SmpConnection {
  fromId: string;
  lane: SmpLanes;
  pathId: string;
  signal: SmpSignalModes;
  toId: string;
}
