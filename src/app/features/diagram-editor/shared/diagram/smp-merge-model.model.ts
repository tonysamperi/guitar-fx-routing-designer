

/** B lane rejoins A at the boundary before `column` (split.column < column <= diagram.columns). */
export interface SmpMergeModel {
  column: number;
  id: string;
  pathId: string;
}
