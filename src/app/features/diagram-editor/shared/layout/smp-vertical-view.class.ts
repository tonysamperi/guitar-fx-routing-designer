import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpConnection, SmpDiagram, SmpLanes, SmpSlotRef } from '../diagram/smp-types';
import { SmpDiagramLayout } from './smp-diagram-layout.model';
import { SmpDiagramViewBase } from './smp-diagram-view-base.class';
import { SMP_GEOMETRY } from './smp-geometry.const';
import { SmpPathLayout } from './smp-path-layout.model';
import { SmpPoint } from './smp-point.model';
import { SMP_VERTICAL_GEOMETRY } from './smp-vertical-geometry.const';

/** Top-to-bottom chain view: columns along Y, lanes and paths stacked along X. */
export class SmpVerticalView extends SmpDiagramViewBase {
  readonly flowPitch = SMP_VERTICAL_GEOMETRY.colH;

  protected readonly _blockFlowRadius = SMP_GEOMETRY.cardH / 2;

  protected readonly _markerSide = (SMP_GEOMETRY.junctionR + (SMP_VERTICAL_GEOMETRY.colH + SMP_GEOMETRY.junctionGutter - SMP_GEOMETRY.cardH) / 2) / 2;

  protected readonly _slotTolerance = SMP_GEOMETRY.cardW / 2 + 12;

  computeLayout(d: SmpDiagram): SmpDiagramLayout {
    const { ioGap, ioR, junctionGutter, padX, padY } = SMP_GEOMETRY;
    const { colH, labelH, laneW, pathGap } = SMP_VERTICAL_GEOMETRY;
    const columns = this._visibleColumns(d);
    const inputY = padY + labelH + ioR;
    const rowsStart = inputY + ioR + ioGap;
    const junctionColumns = (pathId: string): number[] =>
      [SmpDiagramOperations.findSplit(d, pathId)?.column, SmpDiagramOperations.findMerge(d, pathId)?.column].filter((c): c is number => c !== undefined);
    const gutter = (pathId: string, below: (j: number) => boolean): number => junctionGutter * junctionColumns(pathId).filter(below).length;
    const rowY = (pathId: string, c: number): number => rowsStart + c * colH + colH / 2 + gutter(pathId, (j) => j <= c);
    const boundaryY = (pathId: string, c: number): number =>
      rowsStart + c * colH + gutter(pathId, (j) => j < c) + (junctionColumns(pathId).includes(c) ? junctionGutter / 2 : 0);
    const extra = Math.max(0, ...d.paths.map((p) => junctionColumns(p.id).length)) * junctionGutter;
    const outputY = rowsStart + columns * colH + extra + ioGap + ioR;

    const nodes = new Map<string, SmpPoint>();
    let left = padX;
    const paths: SmpPathLayout[] = d.paths.map((p) => {
      const split = SmpDiagramOperations.findSplit(d, p.id);
      const merge = SmpDiagramOperations.findMerge(d, p.id);
      const laneRail = { [SmpLanes.A]: left + laneW / 2, [SmpLanes.B]: left + laneW * 1.5 };
      const trunkRail = split ? (laneRail[SmpLanes.A] + laneRail[SmpLanes.B]) / 2 : laneRail[SmpLanes.A];
      left += (split ? laneW * 2 : laneW) + pathGap;

      nodes.set(p.input.id, { x: trunkRail, y: inputY });
      nodes.set(p.outputA.id, { x: merge ? trunkRail : laneRail[SmpLanes.A], y: outputY });
      if (split) {
        nodes.set(p.outputB.id, { x: laneRail[SmpLanes.B], y: outputY });
        nodes.set(split.id, { x: trunkRail, y: boundaryY(p.id, split.column) });
      }
      if (merge) {
        nodes.set(merge.id, { x: trunkRail, y: boundaryY(p.id, merge.column) });
      }
      for (const lane of [SmpLanes.A, SmpLanes.B]) {
        p.lanes[lane].forEach((b, c) => {
          if (b) {
            nodes.set(b.id, { x: this._slotRail(d, p.id, c, lane, laneRail, trunkRail), y: rowY(p.id, c) });
          }
        });
      }
      return {
        hasMerge: !!merge,
        hasSplit: !!split,
        labelTransform: `translate(${trunkRail} ${padY + 14})`,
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
      return { x: pl ? this._slotRail(d, ref.pathId, ref.column, ref.lane, pl.laneRail, pl.trunkRail) : 0, y: rowY(ref.pathId, ref.column) };
    };

    const layout: SmpDiagramLayout = {
      boundaryAt: boundaryY,
      columnPos: rowY,
      height: outputY + ioR + padY,
      hitSlot: (x, y) => this.hitSlot(d, layout, x, y),
      nodes,
      paths,
      slotPos,
      width: left - pathGap + padX,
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
    if (from.x !== rail) {
      d += `C${from.x} ${from.y + r / 2} ${rail} ${from.y + r / 2} ${rail} ${from.y + r}`;
    }
    if (to.x !== rail) {
      d += `L${rail} ${to.y - r}C${rail} ${to.y - r / 2} ${to.x} ${to.y - r / 2} ${to.x} ${to.y}`;
    } else {
      d += `L${rail} ${to.y}`;
    }
    return d;
  }

  fitScale(layout: SmpDiagramLayout, viewportW: number, viewportH: number): number {
    return viewportH > 0 ? Math.min(1, viewportH / layout.height) : viewportW > 0 ? Math.min(1, viewportW / layout.width) : 1;
  }

  // ───────────────────────────────
  // 🟧 PROTECTED INSTANCE METHODS
  // ───────────────────────────────

  protected _flowCoordinate(p: SmpPoint): number {
    return p.y;
  }

  protected _point(flow: number, rail: number): SmpPoint {
    return { x: rail, y: flow };
  }

  protected _railCoordinate(p: SmpPoint): number {
    return p.x;
  }
}
