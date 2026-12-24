import { SmpDiagramOperations } from './smp-diagram';
import { SmpBlockInstance, SmpDiagram, SmpLanes } from './smp-types';
import { SmpItem } from './smp-item.type';
import { SmpBranch } from './smp-branch.class';
import { SmpSplit } from './smp-split.class';

export class SmpPath {
  constructor(readonly id: string, readonly input: SmpBlockInstance, readonly main: SmpBranch, readonly name: string) {}

  static fromDiagram(d: SmpDiagram, pathId: string): SmpPath | null {
    const path = SmpDiagramOperations.findPath(d, pathId);
    if (!path) {
      return null;
    }
    const split = SmpDiagramOperations.findSplit(d, path.id);
    const merge = SmpDiagramOperations.findMerge(d, path.id);
    const mainBefore = path.lanes[SmpLanes.A].slice(0, split?.column ?? d.columns).filter((block): block is SmpBlockInstance => !!block);
    const mainAfter = split && merge ? path.lanes[SmpLanes.A].slice(merge.column).filter((block): block is SmpBlockInstance => !!block) : [];
    const mainItems: SmpItem[] = [...mainBefore];
    if (split) {
      const branchEnd = merge?.column ?? d.columns;
      const branchA = new SmpBranch(path.lanes[SmpLanes.A].slice(split.column, branchEnd).filter((block): block is SmpBlockInstance => !!block), merge ? undefined : path.outputA);
      const branchB = new SmpBranch(path.lanes[SmpLanes.B].slice(split.column, branchEnd).filter((block): block is SmpBlockInstance => !!block), merge ? undefined : path.outputB);
      mainItems.push(new SmpSplit([branchA, branchB], split.id, split.kind, !!merge), ...mainAfter);
    }
    return new SmpPath(path.id, path.input, new SmpBranch(mainItems, path.outputA), path.name);
  }
}
