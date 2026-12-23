import { SmpLanes } from '../diagram/smp-types';

export interface SmpInsertPoint {
  index: number;
  lane: SmpLanes;
  pathId: string;
  /** When the point sits exactly on a junction boundary: does the junction move with the inserted column? */
  shiftMerge: boolean;
  shiftSplit: boolean;
}
