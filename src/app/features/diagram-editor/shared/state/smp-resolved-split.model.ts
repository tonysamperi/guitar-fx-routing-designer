import { SmpSelectionKinds, SmpSplitModel } from '../diagram/smp-types';

export interface SmpResolvedSplit {
  kind: SmpSelectionKinds.Split;
  split: SmpSplitModel;
}
