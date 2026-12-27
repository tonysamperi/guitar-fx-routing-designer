import { describe, expect, it } from 'vitest';
import { SmpDiagramOperations } from '../shared/diagram/smp-diagram';
import { SmpLanes, SmpSelectionKinds } from '../shared/diagram/smp-types';
import { SmpBlockRegistry } from '../shared/registry/smp-registry';
import { SmpDiagramStore } from './smp-diagram-store.service';

describe('SmpDiagramStore.duplicateSelected', () => {
  it('adds the duplicate next to the selected block and selects it', () => {
    const store = new SmpDiagramStore();
    const path = SmpDiagramOperations.createPath(
      'Path 1',
      SmpBlockRegistry.createBlock('in:guitar'),
      SmpBlockRegistry.createBlock('out:quarter'),
      SmpBlockRegistry.createBlock('out:quarter'),
    );
    const original = SmpBlockRegistry.createBlock('fx:delay', { id: 'b1', label: 'Delay 1' });
    const diagram = SmpDiagramOperations.setSlot(
      SmpDiagramOperations.createDiagram('Test', [path]),
      { column: 0, lane: SmpLanes.A, pathId: path.id },
      original,
    );
    store.load(diagram);
    store.select(SmpSelectionKinds.Block, original.id);

    store.duplicateSelected();

    const selection = store.selection();
    expect(selection?.kind).toBe(SmpSelectionKinds.Block);
    expect(selection?.id).not.toBe(original.id);
    expect(SmpDiagramOperations.locate(store.diagram(), selection!.id)).not.toBeNull();
    expect(store.diagram().paths[0].lanes[SmpLanes.A][1]?.id).toBe(selection!.id);
    expect(store.inspectorOpen()).toBe(!1);
  });
});
