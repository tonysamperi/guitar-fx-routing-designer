import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpBranchView } from '../diagram/smp-branch-view.class';
import { SmpConnection, SmpDiagram, SmpLanes, SmpSlotRef } from '../diagram/smp-types';
import { SmpPoint } from './smp-point.model';
import { SmpPathLayout } from './smp-path-layout.model';
import { SmpDiagramLayout } from './smp-diagram-layout.model';
import { SmpInsertMarker } from './smp-insert-marker.model';
export * from './smp-point.model';
export * from './smp-path-layout.model';
export * from './smp-diagram-layout.model';
export * from './smp-insert-point.model';
export * from './smp-insert-marker.model';

export const SMP_GEOMETRY = {
  cardH: 72,
  cardW: 80,
  colW: 152,
  curve: 24,
  ioGap: 44,
  /** Extra width added at every split/merge so that nodes keep clear of the neighbouring blocks. */
  junctionGutter: 24,
  ioR: 26,
  junctionR: 13,
  labelW: 64,
  laneH: 112,
  padX: 24,
  padY: 24,
  pathGap: 36,
} as const;

/** Lane A slots outside the parallel section sit on the trunk (centred between A and B). */
function slotY(d: SmpDiagram, ref: SmpSlotRef, laneY: Record<SmpLanes, number>, trunkY: number): number {
  if (ref.lane === SmpLanes.B) {
    return laneY[SmpLanes.B];
  }
  const split = SmpDiagramOperations.findSplit(d, ref.pathId);
  const merge = SmpDiagramOperations.findMerge(d, ref.pathId);
  const parallel = !!split && ref.column >= split.column && (!merge || ref.column < merge.column);
  return parallel ? laneY[SmpLanes.A] : trunkY;
}

export class SmpLayoutOperations {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /** Hover "+" markers: one per column boundary and active lane; at split/merge boundaries one on each side of the node. */
  static computeInsertMarkers(d: SmpDiagram, layout: SmpDiagramLayout): SmpInsertMarker[] {
    const out: SmpInsertMarker[] = [];
    const side = (SMP_GEOMETRY.junctionR + (SMP_GEOMETRY.colW + SMP_GEOMETRY.junctionGutter - SMP_GEOMETRY.cardW) / 2) / 2;
    for (const branch of SmpBranchView.fromDiagram(d)) {
      if (!branch.pathId || branch.lane === undefined) {
        continue;
      }
      const pathId = branch.pathId;
      const lane = branch.lane;
      const split = SmpDiagramOperations.findSplit(d, pathId);
      const merge = SmpDiagramOperations.findMerge(d, pathId);
      branch.markerBoundaries().forEach(({ boundary, column }) => {
        SmpLayoutOperations._addBlockMarker(out, layout, pathId, lane, column, boundary, side, split, merge);
      });
    }
    return out;
  }

  /** Pure geometry for a diagram: no Angular, no DOM. */
  static computeLayout(d: SmpDiagram): SmpDiagramLayout {
    const { cardH, colW, ioGap, ioR, labelW, laneH, padX, padY, pathGap } = SMP_GEOMETRY;
    const columns = SmpLayoutOperations._visibleColumns(d);
    const inputX = padX + labelW + ioR;
    const colsStart = inputX + ioR + ioGap;
    // Per-path horizontal map: split/merge boundaries get an extra gutter, in-line blocks stay close together.
    const junctionColumns = (pathId: string): number[] =>
      [SmpDiagramOperations.findSplit(d, pathId)?.column, SmpDiagramOperations.findMerge(d, pathId)?.column].filter((c): c is number => c !== undefined);
    const gutter = (pathId: string, below: (j: number) => boolean): number =>
      SMP_GEOMETRY.junctionGutter * junctionColumns(pathId).filter(below).length;
    const colX = (pathId: string, c: number): number =>
      colsStart + c * colW + colW / 2 + gutter(pathId, (j) => j <= c);
    const boundaryX = (pathId: string, c: number): number =>
      colsStart + c * colW + gutter(pathId, (j) => j < c) + (junctionColumns(pathId).includes(c) ? SMP_GEOMETRY.junctionGutter / 2 : 0);
    const extra = Math.max(0, ...d.paths.map((p) => junctionColumns(p.id).length)) * SMP_GEOMETRY.junctionGutter;
    const outputX = colsStart + columns * colW + extra + ioGap + ioR;

    const nodes = new Map<string, SmpPoint>();
    let cursor = padY;
    const paths: SmpPathLayout[] = d.paths.map((p) => {
      const top = cursor;
      cursor += (SmpDiagramOperations.findSplit(d, p.id) ? laneH * 2 : laneH) + pathGap;
      const laneY = { [SmpLanes.A]: top + laneH / 2, [SmpLanes.B]: top + laneH * 1.5 };
      const split = SmpDiagramOperations.findSplit(d, p.id);
      const merge = SmpDiagramOperations.findMerge(d, p.id);
      const trunkY = split ? (laneY[SmpLanes.A] + laneY[SmpLanes.B]) / 2 : laneY[SmpLanes.A];

      nodes.set(p.input.id, { x: inputX, y: trunkY });
      nodes.set(p.outputA.id, { x: outputX, y: merge ? trunkY : laneY[SmpLanes.A] });
      if (split) {
        nodes.set(p.outputB.id, { x: outputX, y: laneY[SmpLanes.B] });
      }
      if (split) {
        nodes.set(split.id, { x: boundaryX(p.id, split.column), y: trunkY });
      }
      if (merge) {
        nodes.set(merge.id, { x: boundaryX(p.id, merge.column), y: trunkY });
      }
      for (const lane of [SmpLanes.A, SmpLanes.B]) {
        p.lanes[lane].forEach((b, c) => {
          if (b) {
            nodes.set(b.id, { x: colX(p.id, c), y: slotY(d, { column: c, lane, pathId: p.id }, laneY, trunkY) });
          }
        });
      }
      return { hasMerge: !!merge, hasSplit: !!split, laneY, mergeId: merge?.id, name: p.name, pathId: p.id, splitId: split?.id, trunkY };
    });

    const slotPos = (ref: SmpSlotRef): SmpPoint => {
      const pl = paths.find((p) => p.pathId === ref.pathId);
      return { x: colX(ref.pathId, ref.column), y: pl ? slotY(d, ref, pl.laneY, pl.trunkY) : 0 };
    };

    const hitSlot = (x: number, y: number): SmpSlotRef | null => {
      let best: { dist: number; ref: SmpSlotRef } | null = null;
      for (const pl of paths) {
        let column = 0;
        for (let c = 1; c < columns; c++) {
          if (Math.abs(x - colX(pl.pathId, c)) < Math.abs(x - colX(pl.pathId, column))) {
            column = c;
          }
        }
        if (Math.abs(x - colX(pl.pathId, column)) > colW / 2 + SMP_GEOMETRY.junctionGutter) {
          continue;
        }
        for (const lane of [SmpLanes.A, SmpLanes.B]) {
          const ref: SmpSlotRef = { column, lane, pathId: pl.pathId };
          const dist = Math.abs(y - slotPos(ref).y);
          if (dist <= cardH / 2 + 12 && SmpDiagramOperations.isSlotActive(d, ref) && (!best || dist < best.dist)) {
            best = { dist, ref };
          }
        }
      }
      return best?.ref ?? null;
    };

    return {
      boundaryX,
      colX,
      colsStart,
      height: cursor - pathGap + padY,
      hitSlot,
      nodes,
      paths,
      slotPos,
      width: outputX + ioR + padX,
    };
  }

  /** SVG path data for a wire. Branch wires run on their lane rail with smooth curves at split/merge nodes. */
  static connectionPath(c: SmpConnection, layout: SmpDiagramLayout): string | null {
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
    const rail = pl.laneY[c.lane];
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

  // ───────────────────────────────
  // PRIVATE STATIC METHODS
  // ───────────────────────────────

  private static _addBlockMarker(
    out: SmpInsertMarker[],
    layout: SmpDiagramLayout,
    pathId: string,
    lane: SmpLanes,
    blockColumn: number,
    boundary: number,
    side: number,
    split: ReturnType<typeof SmpDiagramOperations.findSplit>,
    merge: ReturnType<typeof SmpDiagramOperations.findMerge>,
  ): void {
    const beforeBlock = boundary === blockColumn;
    const atSplit = split?.column === boundary;
    const atMerge = merge?.column === boundary;
    const dx = atSplit || atMerge ? (beforeBlock ? side : -side) : 0;
    const key = `${pathId}:${lane}:${boundary}:${dx}`;
    if (out.some((marker) => marker.key === key)) {
      return;
    }
    out.push({
      index: boundary,
      key,
      lane,
      pathId,
      shiftMerge: atMerge && !beforeBlock,
      shiftSplit: atSplit && !beforeBlock,
      x: layout.boundaryX(pathId, boundary) + dx,
      y: layout.slotPos({ column: blockColumn, lane, pathId }).y,
    });
  }

  private static _visibleColumns(d: SmpDiagram): number {
    return Math.max(
      1,
      ...d.paths.map((path) => {
        const lastBlock = Math.max(...[SmpLanes.A, SmpLanes.B].map((lane) => path.lanes[lane].reduce((last, block, column) => (block ? column + 1 : last), 0)));
        const split = SmpDiagramOperations.findSplit(d, path.id)?.column ?? 0;
        const merge = SmpDiagramOperations.findMerge(d, path.id)?.column ?? 0;
        return Math.max(lastBlock, split + 1, merge + (SmpDiagramOperations.findMerge(d, path.id) ? 1 : 0));
      }),
    );
  }
}
