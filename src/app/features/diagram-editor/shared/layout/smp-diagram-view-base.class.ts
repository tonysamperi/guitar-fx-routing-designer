import { SmpBranchView } from '../diagram/smp-branch-view.class';
import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpConnection, SmpDiagram, SmpLanes, SmpSlotRef } from '../diagram/smp-types';
import { SmpDiagramLayout } from './smp-diagram-layout.model';
import { SmpDiagramView } from './smp-diagram-view.interface';
import { SMP_GEOMETRY } from './smp-geometry.const';
import { SmpInsertMarker } from './smp-insert-marker.model';
import { SmpPoint } from './smp-point.model';

/** Shared topology for diagram views: column bounds, slot hit testing, insert markers and visible columns. */
export abstract class SmpDiagramViewBase implements SmpDiagramView {
  abstract readonly flowPitch: number;

  protected abstract readonly _blockFlowRadius: number;

  protected abstract readonly _markerSide: number;

  protected abstract readonly _slotTolerance: number;

  boundaryFromPoint(d: SmpDiagram, layout: SmpDiagramLayout, pathId: string, p: SmpPoint): number {
    const flow = this._flowCoordinate(p);
    const half = this.flowPitch / 2;
    let best = 0;
    let bestDist = Infinity;
    for (let b = 0; b <= d.columns; b++) {
      const boundary =
        b === 0
          ? layout.columnPos(pathId, 0) - half
          : b === d.columns
            ? layout.columnPos(pathId, d.columns - 1) + half
            : (layout.columnPos(pathId, b - 1) + layout.columnPos(pathId, b)) / 2;
      const dist = Math.abs(flow - boundary);
      if (dist < bestDist) {
        best = b;
        bestDist = dist;
      }
    }
    return best;
  }

  computeInsertMarkers(d: SmpDiagram, layout: SmpDiagramLayout): SmpInsertMarker[] {
    const out: SmpInsertMarker[] = [];
    for (const branch of SmpBranchView.fromDiagram(d)) {
      if (!branch.pathId || branch.lane === undefined) {
        continue;
      }
      const pathId = branch.pathId;
      const lane = branch.lane;
      const split = SmpDiagramOperations.findSplit(d, pathId);
      const merge = SmpDiagramOperations.findMerge(d, pathId);
      branch.markerBoundaries().forEach(({ boundary, column }) => {
        this._addBlockMarker(out, layout, pathId, lane, column, boundary, split, merge);
      });
    }
    return out;
  }

  abstract computeLayout(d: SmpDiagram): SmpDiagramLayout;

  connectionJacks(c: SmpConnection, layout: SmpDiagramLayout, d: SmpDiagram): SmpPoint[] {
    const path = d.paths.find((candidate) => candidate.id === c.pathId);
    const pathLayout = layout.paths.find((candidate) => candidate.pathId === c.pathId);
    const ioIds = [path?.input.id, path?.outputA.id, path?.outputB.id].filter((id): id is string => !!id);
    const junctionIds = [pathLayout?.splitId, pathLayout?.mergeId].filter((id): id is string => !!id);

    return [
      this._connectionJackPoint(c.fromId, 1, ioIds, junctionIds, layout),
      this._connectionJackPoint(c.toId, -1, ioIds, junctionIds, layout),
    ].filter((point): point is SmpPoint => point !== null);
  }

  abstract connectionPath(c: SmpConnection, layout: SmpDiagramLayout): string | null;

  abstract fitScale(layout: SmpDiagramLayout, viewportW: number, viewportH: number): number;

  hitSlot(d: SmpDiagram, layout: SmpDiagramLayout, x: number, y: number): SmpSlotRef | null {
    const p = { x, y };
    const flow = this._flowCoordinate(p);
    const rail = this._railCoordinate(p);
    let best: { dist: number; ref: SmpSlotRef } | null = null;
    for (const pl of layout.paths) {
      let column = 0;
      for (let c = 1; c < this._visibleColumns(d); c++) {
        if (Math.abs(flow - layout.columnPos(pl.pathId, c)) < Math.abs(flow - layout.columnPos(pl.pathId, column))) {
          column = c;
        }
      }
      if (Math.abs(flow - layout.columnPos(pl.pathId, column)) > this.flowPitch / 2 + SMP_GEOMETRY.junctionGutter) {
        continue;
      }
      for (const lane of [SmpLanes.A, SmpLanes.B]) {
        const ref: SmpSlotRef = { column, lane, pathId: pl.pathId };
        const dist = Math.abs(rail - this._railCoordinate(layout.slotPos(ref)));
        if (dist <= this._slotTolerance && SmpDiagramOperations.isSlotActive(d, ref) && (!best || dist < best.dist)) {
          best = { dist, ref };
        }
      }
    }
    return best?.ref ?? null;
  }

  // ───────────────────────────────
  // 🟧 PROTECTED INSTANCE METHODS
  // ───────────────────────────────

  protected abstract _flowCoordinate(p: SmpPoint): number;

  protected abstract _point(flow: number, rail: number): SmpPoint;

  protected abstract _railCoordinate(p: SmpPoint): number;

  protected _slotRail(
    d: SmpDiagram,
    pathId: string,
    column: number,
    lane: SmpLanes,
    laneRail: Record<SmpLanes, number>,
    trunkRail: number,
  ): number {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    const parallel = !!split && column >= split.column && (!merge || column < merge.column);
    return lane === SmpLanes.B || parallel ? laneRail[lane] : trunkRail;
  }

  protected _visibleColumns(d: SmpDiagram): number {
    return Math.max(
      1,
      ...d.paths.map((path) => {
        const lastBlock = Math.max(...[SmpLanes.A, SmpLanes.B].map((lane) => path.lanes[lane].reduce((last, block, column) => (block ? column + 1 : last), 0)));
        const split = SmpDiagramOperations.findSplit(d, path.id)?.column ?? 0;
        const merge = SmpDiagramOperations.findMerge(d, path.id);
        return Math.max(lastBlock, split + 1, merge ? merge.column + 1 : 0);
      }),
    );
  }

  // ───────────────────────────────
  // 🟥 PRIVATE INSTANCE METHODS
  // ───────────────────────────────

  private _addBlockMarker(
    out: SmpInsertMarker[],
    layout: SmpDiagramLayout,
    pathId: string,
    lane: SmpLanes,
    blockColumn: number,
    boundary: number,
    split: ReturnType<typeof SmpDiagramOperations.findSplit>,
    merge: ReturnType<typeof SmpDiagramOperations.findMerge>,
  ): void {
    const beforeBlock = boundary === blockColumn;
    const atSplit = split?.column === boundary;
    const atMerge = merge?.column === boundary;
    const shift = atSplit || atMerge ? (beforeBlock ? this._markerSide : -this._markerSide) : 0;
    const key = `${pathId}:${lane}:${boundary}:${shift}`;
    if (out.some((marker) => marker.key === key)) {
      return;
    }
    const slot = layout.slotPos({ column: blockColumn, lane, pathId });
    out.push({
      index: boundary,
      key,
      lane,
      pathId,
      shiftMerge: atMerge && !beforeBlock,
      shiftSplit: atSplit && !beforeBlock,
      ...this._point(layout.boundaryAt(pathId, boundary) + shift, this._railCoordinate(slot)),
    });
  }

  private _connectionJackPoint(
    nodeId: string,
    direction: 1 | -1,
    ioIds: string[],
    junctionIds: string[],
    layout: SmpDiagramLayout,
  ): SmpPoint | null {
    const point = layout.nodes.get(nodeId);
    if (!point || junctionIds.includes(nodeId)) {
      return null;
    }

    const nodeRadius = ioIds.includes(nodeId) ? SMP_GEOMETRY.ioR : this._blockFlowRadius;
    const offset = nodeRadius + SMP_GEOMETRY.jackR;
    return this._point(this._flowCoordinate(point) + direction * offset, this._railCoordinate(point));
  }
}
