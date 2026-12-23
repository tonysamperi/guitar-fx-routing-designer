import { SmpSplitKinds } from './smp-split-kinds.enum';

/** B lane starts at the boundary before `column` (0-based). */
export interface SmpSplitModel {
  column: number;
  id: string;
  kind: SmpSplitKinds;
  pathId: string;
}
