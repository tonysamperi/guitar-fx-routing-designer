import { describe, expect, it } from 'vitest';
import { SmpSignalConnections } from '../diagram/smp-connections';
import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpLanes } from '../diagram/smp-types';
import { SmpBlockRegistry } from '../registry/smp-registry';
import { SmpLayoutOperations } from './smp-layout';
import { SMP_VERTICAL_GEOMETRY } from './smp-vertical-geometry.const';
import { SmpViewModes } from './smp-view-modes.enum';

function createDiagram(withSplit = !1) {
  const path = SmpDiagramOperations.createPath(
    'Path 1',
    SmpBlockRegistry.createBlock('in:guitar'),
    SmpBlockRegistry.createBlock('out:quarter'),
    SmpBlockRegistry.createBlock('out:quarter'),
    4,
  );
  let d = SmpDiagramOperations.createDiagram('Test', [path], 4);
  d = SmpDiagramOperations.setSlot(d, { column: 0, lane: SmpLanes.A, pathId: path.id }, SmpBlockRegistry.createBlock('fx:eq', { id: 'eq0' }));
  if (withSplit) {
    d = SmpDiagramOperations.addSplit(d, path.id, 1);
    d = SmpDiagramOperations.addMerge(d, path.id, 3);
    d = SmpDiagramOperations.setSlot(d, { column: 2, lane: SmpLanes.B, pathId: path.id }, SmpBlockRegistry.createBlock('fx:delay', { id: 'dly2' }));
  }
  return { diagram: d, pathId: path.id };
}

describe('SmpLayoutOperations views', () => {
  it('lays out the horizontal chain left-to-right with rotated path labels', () => {
    const { diagram, pathId } = createDiagram();
    const layout = SmpLayoutOperations.view(SmpViewModes.Horizontal).computeLayout(diagram);
    const pl = layout.paths[0];

    expect(layout.height).toBeGreaterThan(0);
    expect(layout.width).toBeGreaterThan(layout.height);
    expect(layout.columnPos(pathId, 1)).toBeGreaterThan(layout.columnPos(pathId, 0));
    expect(pl.laneRail[SmpLanes.B]).toBeGreaterThan(pl.laneRail[SmpLanes.A]);
    expect(pl.labelTransform).toContain('rotate(-90)');
    expect(SmpLayoutOperations.view(SmpViewModes.Horizontal).fitScale(layout, 600, 200)).toBeCloseTo(1);
  });

  it('lays out the vertical chain top-to-bottom with upright path labels', () => {
    const { diagram, pathId } = createDiagram();
    const layout = SmpLayoutOperations.view(SmpViewModes.Vertical).computeLayout(diagram);
    const pl = layout.paths[0];

    expect(layout.width).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(layout.width);
    expect(layout.columnPos(pathId, 1)).toBeGreaterThan(layout.columnPos(pathId, 0));
    expect(pl.laneRail[SmpLanes.B]).toBeGreaterThan(pl.laneRail[SmpLanes.A]);
    expect(pl.laneRail[SmpLanes.B] - pl.laneRail[SmpLanes.A]).toBe(SMP_VERTICAL_GEOMETRY.laneW);
    expect(pl.labelTransform).not.toContain('rotate');
    expect(SmpLayoutOperations.view(SmpViewModes.Vertical).fitScale(layout, 600, 200)).toBeLessThan(1);
  });

  it('hit-tests slots and snaps junction boundaries along the active flow axis in both views', () => {
    const { diagram, pathId } = createDiagram(!0);
    for (const mode of [SmpViewModes.Horizontal, SmpViewModes.Vertical]) {
      const view = SmpLayoutOperations.view(mode);
      const layout = view.computeLayout(diagram);
      const slot = layout.slotPos({ column: 0, lane: SmpLanes.A, pathId });

      expect(view.hitSlot(diagram, layout, slot.x, slot.y)).toEqual({ column: 0, lane: SmpLanes.A, pathId });
      expect(view.boundaryFromPoint(diagram, layout, pathId, layout.slotPos({ column: 1, lane: SmpLanes.A, pathId }))).toBe(1);
      expect(view.computeInsertMarkers(diagram, layout).length).toBeGreaterThan(0);
    }
  });

  it('routes branch wires onto the lane rail of each view', () => {
    const { diagram } = createDiagram(!0);
    const horizontal = SmpLayoutOperations.view(SmpViewModes.Horizontal);
    const vertical = SmpLayoutOperations.view(SmpViewModes.Vertical);
    const hLayout = horizontal.computeLayout(diagram);
    const vLayout = vertical.computeLayout(diagram);
    const branch = SmpSignalConnections.computeConnections(diagram).find((c) => c.lane === SmpLanes.B && c.fromId === diagram.splits[0].id)!;

    const hPath = horizontal.connectionPath(branch, hLayout);
    const vPath = vertical.connectionPath(branch, vLayout);
    expect(hPath).toContain(` ${hLayout.paths[0].laneRail[SmpLanes.B]}`);
    expect(vPath).toContain(`M${vLayout.paths[0].trunkRail} `);
    expect(vPath).toContain(`C${vLayout.paths[0].trunkRail} `);
  });
});
