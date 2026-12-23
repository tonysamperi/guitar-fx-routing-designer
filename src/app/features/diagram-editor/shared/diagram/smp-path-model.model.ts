import { SmpLanes } from './smp-lanes.enum';
import { SmpBlockInstance } from './smp-block-instance.model';
import { SmpLaneSlots } from './smp-lane-slots.model';

export interface SmpPathModel {
  id: string;
  input: SmpBlockInstance;
  lanes: Record<SmpLanes, SmpLaneSlots>;
  name: string;
  outputA: SmpBlockInstance;
  /** Used only when the path has a split and no merge. */
  outputB: SmpBlockInstance;
}
