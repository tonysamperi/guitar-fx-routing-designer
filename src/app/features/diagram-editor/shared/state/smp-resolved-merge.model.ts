import { SmpMergeModel, SmpSelectionKinds } from '../diagram/smp-types';

export interface SmpResolvedMerge {
  kind: SmpSelectionKinds.Merge;
  merge: SmpMergeModel;
}
