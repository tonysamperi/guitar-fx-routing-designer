import { SmpLanes } from './smp-types';

export interface SmpInsertAt {
  index: number;
  lane: SmpLanes;
  pathId: string;
  shiftMerge: boolean;
  shiftSplit: boolean;
}
