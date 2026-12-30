import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpConnection, SmpDiagram, SmpLanes, SmpSlotRef } from '../diagram/smp-types';
import { SmpDiagramLayout } from './smp-diagram-layout.model';
import { SmpDiagramViewBase } from './smp-diagram-view-base.class';
import { SMP_GEOMETRY } from './smp-geometry.const';
import { SMP_HORIZONTAL_GEOMETRY } from './smp-horizontal-geometry.const';
import { SmpPathLayout } from './smp-path-layout.model';
import { SmpPoint } from './smp-point.model';

/** Left-to-right chain view: columns along X, lanes and paths stacked along Y. */
export class SmpHorizontalView extends SmpDiagramViewBase {
  readonly flowPitch = SMP_HORIZONTAL_GEOMETRY.colW;

  protected readonly _blockFlowRadius = SMP_GEOMETRY.cardW / 2;

  protected readonly _markerSide = (SMP_GEOMETRY.junctionR + (SMP_HORIZONTAL_GEOMETRY.colW + SMP_GEOMETRY.junctionGutter - SMP_GEOMETRY.cardW) / 2) / 2;

  protected readonly _slotTolerance = SMP_GEOMETRY.cardH / 2 + 12;

  computeLayout(d: SmpDiagram): SmpDiagramLayout {
    const { ioGap, ioR, junctionGutter, padX, padY } = SMP_GEOMETRY;
    const { colW, labelW, laneH, pathGap } = SMP_HORIZONTAL_GEOMETRY;
    const columns = this._visibleColumns(d);
    const inputX = padX + labelW + ioR;
    const colsStart = inputX + ioR + ioGap;
    const junctionColumns = (pathId: string): number[] =>
      [SmpDiagramOperations.findSplit(d, pathId)?.column, SmpDiagramOperations.findMerge(d, pathId)?.column].filter((c): c is number => c !== undefined);
    const gutter = (pathId: string, below: (j: number) => boolean): number => junctionGutter * junctionColumns(pathId).filter(below).length;
    const colX = (pathId: string, c: number): number => colsStart + c * colW + colW / 2 + gutter(pathId, (j) => j <= c);
    const boundaryX = (pathId: string, c: number): number =>
      colsStart + c * colW + gutter(pathId, (j) => j < c) + (junctionColumns(pathId).includes(c) ? junctionGutter / 2 : 0);
    const extra = Math.max(0, ...d.paths.map((p) => junctionColumns(p.id).length)) * junctionGutter;
    const outputX = colsStart + columns * colW + extra + ioGap + ioR;

    const nodes = new Map<string, SmpPoint>();
    let cursor = padY;
    const paths: SmpPathLayout[] = d.paths.map((p) => {
      const top = cursor;
      cursor += (SmpDiagramOperations.findSplit(d, p.id) ? laneH * 2 : laneH) + pathGap;
      const laneRail = { [SmpLanes.A]: top + laneH / 2, [SmpLanes.B]: top + laneH * 1.5 };
      const split = SmpDiagramOperations.findSplit(d, p.id);
      const merge = SmpDiagramOperations.findMerge(d, p.id);
      const trunkRail = split ? (laneRail[SmpLanes.A] + laneRail[SmpLanes.B]) / 2 : laneRail[SmpLanes.A];
      const labelRail = split ? trunkRail : laneRail[SmpLanes.A];

      nodes.set(p.input.id, { x: inputX, y: trunkRail });
      nodes.set(p.outputA.id, { x: outputX, y: merge ? trunkRail : laneRail[SmpLanes.A] });
      if (split) {
        nodes.set(p.outputB.id, { x: outputX, y: laneRail[SmpLanes.B] });
        nodes.set(split.id, { x: boundaryX(p.id, split.column), y: trunkRail });
      }
      if (merge) {
        nodes.set(merge.id, { x: boundaryX(p.id, merge.column), y: trunkRail });
      }
      for (const lane of [SmpLanes.A, SmpLanes.B]) {
        p.lanes[lane].forEach((b, c) => {
          if (b) {
            nodes.set(b.id, { x: colX(p.id, c), y: this._slotRail(d, p.id, c, lane, laneRail, trunkRail) });
          }
        });
      }
      return {
        hasMerge: !!merge,
        hasSplit: !!split,
        labelTransform: `translate(${padX + 8} ${labelRail}) rotate(-90)`,
        laneRail,
        mergeId: merge?.id,
        name: p.name,
        pathId: p.id,
        splitId: split?.id,
        trunkRail,
      };
    });

    const slotPos = (ref: SmpSlotRef): SmpPoint => {
      const pl = paths.find((p) => p.pathId === ref.pathId);
      return { x: colX(ref.pathId, ref.column), y: pl ? this._slotRail(d, ref.pathId, ref.column, ref.lane, pl.laneRail, pl.trunkRail) : 0 };
    };

    const layout: SmpDiagramLayout = {
      boundaryAt: boundaryX,
      columnPos: colX,
      height: cursor - pathGap + padY,
      hitSlot: (x, y) => this.hitSlot(d, layout, x, y),
      nodes,
      paths,
      slotPos,
      width: outputX + ioR + padX,
    };
    return layout;
  }

  connectionPath(c: SmpConnection, layout: SmpDiagramLayout): string | null {
    const from = layout.nodes.get(c.fromId);
    const to = layout.nodes.get(c.toId);
    const pl = layout.paths.find((p) => p.pathId === c.pathId);
    if (!from || !to || !pl) {
      return null;
    }
    const onBranch = c.lane === SmpLanes.B || c.fromId === pl.splitId || c.toId === pl.mergeId;
    if (!onBranch) {
      return `M${from.x} ${from.y}L${to.x} ${to.y}`;
    }
    const rail = pl.laneRail[c.lane];
    const r = SMP_GEOMETRY.curve;
    let d = `M${from.x} ${from.y}`;
    if (from.y !== rail) {
      d += `C${from.x + r / 2} ${from.y} ${from.x + r / 2} ${rail} ${from.x + r} ${rail}`;
    }
    if (to.y !== rail) {
      d += `L${to.x - r} ${rail}C${to.x - r / 2} ${rail} ${to.x - r / 2} ${to.y} ${to.x} ${to.y}`;
    } else {
      d += `L${to.x} ${rail}`;
    }
    return d;
  }

  fitScale(layout: SmpDiagramLayout, viewportW: number): number {
    return viewportW > 0 ? Math.min(1, viewportW / layout.width) : 1;
  }

  // ───────────────────────────────
  // 🟧 PROTECTED INSTANCE METHODS
  // ───────────────────────────────

  protected _flowCoordinate(p: SmpPoint): number {
    return p.x;
  }

  protected _point(flow: number, rail: number): SmpPoint {
    return { x: flow, y: rail };
  }

  protected _railCoordinate(p: SmpPoint): number {
    return p.y;
  }
}
