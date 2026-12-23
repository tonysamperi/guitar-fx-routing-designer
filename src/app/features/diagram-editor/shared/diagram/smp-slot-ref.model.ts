import { SmpLanes } from './smp-lanes.enum';

export interface SmpSlotRef {
  column: number;
  lane: SmpLanes;
  pathId: string;
}
