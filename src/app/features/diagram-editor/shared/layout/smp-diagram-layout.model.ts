import { SmpSlotRef } from '../diagram/smp-types';
import { SmpPoint } from './smp-point.model';
import { SmpPathLayout } from './smp-path-layout.model';

export interface SmpDiagramLayout {
  colX: (pathId: string, column: number) => number;
  colsStart: number;
  height: number;
  /** Boundary between column-1 and column. */
  boundaryX: (pathId: string, column: number) => number;
  hitSlot: (x: number, y: number) => SmpSlotRef | null;
  /** Centers of every addressable node: blocks, I/O, split, merge. */
  nodes: ReadonlyMap<string, SmpPoint>;
  paths: SmpPathLayout[];
  slotPos: (ref: SmpSlotRef) => SmpPoint;
  width: number;
}
