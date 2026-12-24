import { SmpDiagramOperations } from './smp-diagram';
import { SmpBlockInstance, SmpDiagram, SmpLanes } from './smp-types';
import { SmpBranch } from './smp-branch.class';

export class SmpBranchView {
  constructor(
    readonly branch: SmpBranch,
    readonly end: number,
    readonly lane: SmpLanes,
    readonly pathId: string,
    readonly start: number,
  ) {}

  static fromDiagram(d: SmpDiagram): SmpBranchView[] {
    return d.paths.flatMap((path) => {
      const split = SmpDiagramOperations.findSplit(d, path.id);
      const merge = SmpDiagramOperations.findMerge(d, path.id);
      const branchEnd = merge?.column ?? d.columns;
      const ranges = split
        ? [
            { end: split.column, lane: SmpLanes.A, start: 0 },
            { end: branchEnd, lane: SmpLanes.A, start: split.column },
            { end: branchEnd, lane: SmpLanes.B, start: split.column },
            ...(merge && merge.column < d.columns ? [{ end: d.columns, lane: SmpLanes.A, start: merge.column }] : []),
          ]
        : [{ end: d.columns, lane: SmpLanes.A, start: 0 }];
      return ranges.map(
        (range) =>
          new SmpBranchView(
            new SmpBranch(path.lanes[range.lane].slice(range.start, range.end).filter((block): block is SmpBlockInstance => !!block)),
            range.end,
            range.lane,
            path.id,
            range.start,
          ),
      );
    });
  }

  get empty(): boolean {
    return this.branch.empty;
  }

  get placeholderColumn(): number | null {
    return this.empty ? this.start : null;
  }

  markerBoundaries(): readonly { boundary: number; column: number }[] {
    return this.branch.markerBoundaries().map(({ boundary, column }) => ({
      boundary: boundary + this.start,
      column: column + this.start,
    }));
  }
}
