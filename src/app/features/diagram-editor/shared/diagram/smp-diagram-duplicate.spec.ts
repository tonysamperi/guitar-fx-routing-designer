import { describe, expect, it } from 'vitest';
import { SmpBlockRegistry } from '../registry/smp-registry';
import { SmpDiagramOperations } from './smp-diagram';
import { SmpBlockInstance, SmpLanes, SmpSelectionKinds, SmpSignalModes } from './smp-types';

interface SmpFixture {
  diagram: ReturnType<typeof SmpDiagramOperations.createDiagram>;
  pathId: string;
}

function createFixture(columns: number): SmpFixture {
  const path = SmpDiagramOperations.createPath(
    'Path 1',
    SmpBlockRegistry.createBlock('in:guitar'),
    SmpBlockRegistry.createBlock('out:quarter'),
    SmpBlockRegistry.createBlock('out:quarter'),
    columns,
  );
  return { diagram: SmpDiagramOperations.createDiagram('Test', [path], columns), pathId: path.id };
}

function fillLane(fixture: SmpFixture, lane: SmpLanes, count: number, prefix: string) {
  const diagram = structuredClone(fixture.diagram);
  diagram.columns = Math.max(diagram.columns, count);
  diagram.paths.forEach((p) => {
    p.lanes[SmpLanes.A] = Array<SmpBlockInstance | null>(diagram.columns).fill(null);
    p.lanes[SmpLanes.B] = Array<SmpBlockInstance | null>(diagram.columns).fill(null);
  });
  const path = diagram.paths.find((p) => p.id === fixture.pathId)!;
  for (let column = 0; column < count; column++) {
    path.lanes[lane][column] = SmpBlockRegistry.createBlock('fx:eq', {
      id: `${prefix}${column}`,
      label: `EQ ${column}`,
      signal: SmpSignalModes.Mono,
    });
  }
  return diagram;
}

function slotOf(diagram: SmpFixture['diagram'], id: string) {
  const loc = SmpDiagramOperations.locate(diagram, id);
  return loc?.kind === SmpSelectionKinds.Block ? loc.slot : null;
}

describe('SmpDiagramOperations.duplicateBlock', () => {
  it('places the copy in the adjacent right slot on the same lane', () => {
    const fixture = createFixture(8);
    const original = SmpBlockRegistry.createBlock('fx:delay', { id: 'b1', label: 'Delay 1' });
    const diagram = SmpDiagramOperations.setSlot(fixture.diagram, { column: 0, lane: SmpLanes.A, pathId: fixture.pathId }, original);

    const result = SmpDiagramOperations.duplicateBlock(diagram, original.id);

    expect(result).not.toBeNull();
    expect(result!.id).not.toBe(original.id);
    expect(slotOf(result!.diagram, result!.id)).toEqual({ column: 1, lane: SmpLanes.A, pathId: fixture.pathId });
    const copy = SmpDiagramOperations.locate(result!.diagram, result!.id);
    expect(copy?.kind).toBe(SmpSelectionKinds.Block);
    if (copy?.kind === SmpSelectionKinds.Block) {
      expect(copy.block.defId).toBe('fx:delay');
      expect(copy.block.label).toBe('Delay 1');
      expect(copy.block.bypassed).toBe(!1);
    }
  });

  it('inserts the copy immediately after a middle block and shifts the following blocks', () => {
    const fixture = createFixture(8);
    const diagram = fillLane(fixture, SmpLanes.A, 5, 'a');

    const result = SmpDiagramOperations.duplicateBlock(diagram, 'a1');

    expect(result).not.toBeNull();
    expect(slotOf(result!.diagram, result!.id)).toEqual({ column: 2, lane: SmpLanes.A, pathId: fixture.pathId });
    expect(slotOf(result!.diagram, 'a0')?.column).toBe(0);
    expect(slotOf(result!.diagram, 'a1')?.column).toBe(1);
    expect(slotOf(result!.diagram, 'a2')?.column).toBe(3);
    expect(slotOf(result!.diagram, 'a3')?.column).toBe(4);
    expect(slotOf(result!.diagram, 'a4')?.column).toBe(5);
  });

  it('adds an adjacent slot for the last block of a full chain without losing the copy', () => {
    const fixture = createFixture(8);
    const diagram = fillLane(fixture, SmpLanes.A, 8, 'a');

    const result = SmpDiagramOperations.duplicateBlock(diagram, 'a7');

    expect(result).not.toBeNull();
    expect(slotOf(result!.diagram, result!.id)).not.toBeNull();
    expect(slotOf(result!.diagram, result!.id)?.lane).toBe(SmpLanes.A);
    expect(slotOf(result!.diagram, result!.id)?.pathId).toBe(fixture.pathId);
    expect(result!.diagram.columns).toBe(9);
    expect(slotOf(result!.diagram, 'a7')?.column).toBe(7);
    expect(slotOf(result!.diagram, result!.id)?.column).toBe(8);
  });

  it('does not move the copy into an earlier split or a different lane', () => {
    const fixture = createFixture(8);
    const diagram = fillLane(fixture, SmpLanes.A, 8, 'a');
    const withSplit = SmpDiagramOperations.addSplit(diagram, fixture.pathId, 1);
    const withLaneB = SmpDiagramOperations.setSlot(
      withSplit,
      { column: 1, lane: SmpLanes.B, pathId: fixture.pathId },
      SmpBlockRegistry.createBlock('fx:reverb', { id: 'b1', label: 'Reverb' }),
    );

    const result = SmpDiagramOperations.duplicateBlock(withLaneB, 'a7');

    expect(result).not.toBeNull();
    const slot = slotOf(result!.diagram, result!.id);
    expect(slot?.lane).toBe(SmpLanes.A);
    expect(slot?.pathId).toBe(fixture.pathId);
    expect(slotOf(result!.diagram, 'b1')?.lane).toBe(SmpLanes.B);
  });

  it('does not mutate the input diagram or the original block', () => {
    const fixture = createFixture(8);
    const diagram = fillLane(fixture, SmpLanes.A, 8, 'a');
    const before = structuredClone(diagram);

    const result = SmpDiagramOperations.duplicateBlock(diagram, 'a7');

    expect(result).not.toBeNull();
    expect(diagram).toEqual(before);
    expect(result!.diagram).not.toBe(diagram);
  });
});
