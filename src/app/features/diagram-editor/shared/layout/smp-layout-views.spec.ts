import { describe, expect, it } from 'vitest';
import { SmpSignalConnections } from '../diagram/smp-connections';
import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpLanes, SmpSignalModes, SmpSplitKinds } from '../diagram/smp-types';
import { SmpBlockRegistry } from '../registry/smp-registry';
import { SMP_GEOMETRY, SmpLayoutOperations } from './smp-layout';
import { SMP_VERTICAL_GEOMETRY } from './smp-vertical-geometry.const';
import { SmpViewModes } from './smp-view-modes.enum';

function createDiagram(withSplit = !1, splitKind = SmpSplitKinds.Y) {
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
    d = SmpDiagramOperations.addSplit(d, path.id, 1, splitKind);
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

  it('passes connections through empty slots without creating extra branch nodes', () => {
    const { diagram } = createDiagram();
    const connections = SmpSignalConnections.computeConnections(diagram);

    expect(connections).toHaveLength(2);
    expect(connections[1].fromId).toBe('eq0');
    expect(connections[1].toId).toBe(diagram.paths[0].outputA.id);
  });

  it.each([SmpViewModes.Horizontal, SmpViewModes.Vertical])('positions Figma jack endpoints at node edges in %s view', (mode) => {
    const { diagram } = createDiagram();
    const view = SmpLayoutOperations.view(mode);
    const layout = view.computeLayout(diagram);
    const [inputConnection, outputConnection] = SmpSignalConnections.computeConnections(diagram);
    const inputJacks = view.connectionJacks(inputConnection, layout, diagram);
    const outputJacks = view.connectionJacks(outputConnection, layout, diagram);
    const input = layout.nodes.get(diagram.paths[0].input.id)!;
    const effect = layout.nodes.get('eq0')!;
    const output = layout.nodes.get(diagram.paths[0].outputA.id)!;
    const ioOffset = SMP_GEOMETRY.ioR + SMP_GEOMETRY.jackR;
    const blockOffset = SMP_GEOMETRY.cardW / 2 + SMP_GEOMETRY.jackR;

    expect(inputJacks).toHaveLength(2);
    expect(outputJacks).toHaveLength(2);
    if (mode === SmpViewModes.Horizontal) {
      expect(inputJacks[0]).toEqual({ x: input.x + ioOffset, y: input.y });
      expect(inputJacks[1]).toEqual({ x: effect.x - blockOffset, y: effect.y });
      expect(outputJacks[0]).toEqual({ x: effect.x + blockOffset, y: effect.y });
      expect(outputJacks[1]).toEqual({ x: output.x - ioOffset, y: output.y });
      return;
    }

    const verticalBlockOffset = SMP_GEOMETRY.cardH / 2 + SMP_GEOMETRY.jackR;
    expect(inputJacks[0]).toEqual({ x: input.x, y: input.y + ioOffset });
    expect(inputJacks[1]).toEqual({ x: effect.x, y: effect.y - verticalBlockOffset });
    expect(outputJacks[0]).toEqual({ x: effect.x, y: effect.y + verticalBlockOffset });
    expect(outputJacks[1]).toEqual({ x: output.x, y: output.y - ioOffset });
  });

  it.each([SmpViewModes.Horizontal, SmpViewModes.Vertical])('keeps split junctions bare and adds a jack at the branch output in %s view', (mode) => {
    const { diagram: baseDiagram, pathId } = createDiagram();
    const diagram = SmpDiagramOperations.addSplit(baseDiagram, pathId, 1);
    const view = SmpLayoutOperations.view(mode);
    const layout = view.computeLayout(diagram);
    const branch = SmpSignalConnections.computeConnections(diagram).find((connection) => connection.lane === SmpLanes.B)!;
    const branchOutput = layout.nodes.get(diagram.paths[0].outputB.id)!;
    const branchJacks = view.connectionJacks(branch, layout, diagram);
    const ioOffset = SMP_GEOMETRY.ioR + SMP_GEOMETRY.jackR;

    expect(branch.fromId).toBe(diagram.splits[0].id);
    expect(branch.toId).toBe(diagram.paths[0].outputB.id);
    expect(branchJacks).toHaveLength(1);
    if (mode === SmpViewModes.Horizontal) {
      expect(branchJacks[0]).toEqual({ x: branchOutput.x - ioOffset, y: branchOutput.y });
      return;
    }

    expect(branchJacks[0]).toEqual({ x: branchOutput.x, y: branchOutput.y - ioOffset });
  });

  it('routes branch wires onto the lane rail of each view', () => {
    const { diagram } = createDiagram(!0);
    const horizontal = SmpLayoutOperations.view(SmpViewModes.Horizontal);
    const vertical = SmpLayoutOperations.view(SmpViewModes.Vertical);
    const hLayout = horizontal.computeLayout(diagram);
    const vLayout = vertical.computeLayout(diagram);
    const connections = SmpSignalConnections.computeConnections(diagram);
    const branch = connections.find((c) => c.lane === SmpLanes.B && c.fromId === diagram.splits[0].id)!;
    const mergeBranch = connections.find((c) => c.lane === SmpLanes.B && c.toId === diagram.merges[0].id)!;

    const hPath = horizontal.connectionPath(branch, hLayout);
    const vPath = vertical.connectionPath(branch, vLayout);
    const hMergePath = horizontal.connectionPath(mergeBranch, hLayout);
    const vMergePath = vertical.connectionPath(mergeBranch, vLayout);
    expect(hPath).toContain(` ${hLayout.paths[0].laneRail[SmpLanes.B]}`);
    expect(vPath).toContain(`M${vLayout.paths[0].trunkRail} `);
    expect(vPath).toContain(`C${vLayout.paths[0].trunkRail} `);
    expect(hMergePath).toContain('C');
    expect(vMergePath).toContain('C');
    expect(hMergePath).toContain(`${hLayout.nodes.get(diagram.merges[0].id)?.x} ${hLayout.nodes.get(diagram.merges[0].id)?.y}`);
    expect(vMergePath).toContain(`${vLayout.nodes.get(diagram.merges[0].id)?.x} ${vLayout.nodes.get(diagram.merges[0].id)?.y}`);
    expect(horizontal.connectionJacks(branch, hLayout, diagram)).toHaveLength(0);
    expect(vertical.connectionJacks(branch, vLayout, diagram)).toHaveLength(0);
    expect(horizontal.connectionJacks(mergeBranch, hLayout, diagram)).toHaveLength(0);
    expect(vertical.connectionJacks(mergeBranch, vLayout, diagram)).toHaveLength(0);
  });

  it.each([
    { kind: SmpSplitKinds.Y, signal: SmpSignalModes.Mono },
    { kind: SmpSplitKinds.StereoY, signal: SmpSignalModes.Stereo },
  ])('keeps $signal branch mode for split kind $kind', ({ kind, signal }) => {
    const { diagram } = createDiagram(!0, kind);
    const branches = SmpSignalConnections.computeConnections(diagram).filter((connection) => connection.lane === SmpLanes.B);

    expect(branches.length).toBeGreaterThan(0);
    expect(branches.every((connection) => connection.signal === signal)).toBe(!0);
  });
});
