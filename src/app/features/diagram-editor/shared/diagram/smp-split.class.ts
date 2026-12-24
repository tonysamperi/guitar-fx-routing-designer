import { SmpSplitKinds } from './smp-split-kinds.enum';
import { SmpBranch } from './smp-branch.class';

export class SmpSplit {
  constructor(
    readonly branches: readonly SmpBranch[],
    readonly id: string,
    readonly kind: SmpSplitKinds,
    readonly merges: boolean,
  ) {}
}
