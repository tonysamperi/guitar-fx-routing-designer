import { SmpSlotRef } from '../diagram/smp-types';
import { SmpPoint } from './smp-point.model';
import { SmpPathLayout } from './smp-path-layout.model';

export interface SmpDiagramLayout {
  /** Boundary between column-1 and column along the flow axis. */
  boundaryAt: (pathId: string, column: number) => number;
  /** Centre of a column's slot along the flow axis. */
  columnPos: (pathId: string, column: number) => number;
  height: number;
  hitSlot: (x: number, y: number) => SmpSlotRef | null;
  /** Centers of every addressable node: blocks, I/O, split, merge. */
  nodes: ReadonlyMap<string, SmpPoint>;
  paths: SmpPathLayout[];
  slotPos: (ref: SmpSlotRef) => SmpPoint;
  width: number;
}
