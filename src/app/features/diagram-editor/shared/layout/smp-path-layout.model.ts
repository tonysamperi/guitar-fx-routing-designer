import { SmpLanes } from '../diagram/smp-types';

export interface SmpPathLayout {
  hasMerge: boolean;
  hasSplit: boolean;
  labelTransform: string;
  laneRail: Record<SmpLanes, number>;
  mergeId?: string;
  name: string;
  pathId: string;
  splitId?: string;
  /** Rail of the chain outside the parallel section: centred between A and B when the path has a split. */
  trunkRail: number;
}
