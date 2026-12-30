import { describe, expect, it } from 'vitest';
import { SmpDiagramSerialization } from './smp-serialization';
import { SmpDiagramOperations } from './smp-diagram';
import { SmpDiagramValidation } from './smp-validation';
import { SmpLanes } from './smp-types';
import { SmpBlockRegistry } from '../registry/smp-registry';

describe('SmpDiagramValidation block tags', () => {
  it('preserves optional block tags when parsing saved diagrams', () => {
    const path = SmpDiagramOperations.createPath(
      'Path 1',
      SmpBlockRegistry.createBlock('in:guitar'),
      SmpBlockRegistry.createBlock('out:quarter'),
      SmpBlockRegistry.createBlock('out:quarter'),
    );
    const block = { ...SmpBlockRegistry.createBlock('fx:distortion'), tag: 'FUZZ' };
    const diagram = SmpDiagramOperations.setSlot(
      SmpDiagramOperations.createDiagram('Tagged diagram', [path]),
      { column: 0, lane: SmpLanes.A, pathId: path.id },
      block,
    );

    const parsed = SmpDiagramValidation.parseDiagram(JSON.parse(SmpDiagramSerialization.serializeDiagram(diagram)) as unknown);

    expect(parsed.errors).toEqual([]);
    expect(parsed.diagram?.paths[0].lanes[SmpLanes.A][0]?.tag).toBe('FUZZ');
  });

  it('continues to load legacy blocks that do not have a tag property', () => {
    const path = SmpDiagramOperations.createPath(
      'Path 1',
      SmpBlockRegistry.createBlock('in:guitar'),
      SmpBlockRegistry.createBlock('out:quarter'),
      SmpBlockRegistry.createBlock('out:quarter'),
    );
    const block = SmpBlockRegistry.createBlock('fx:distortion');
    const diagram = SmpDiagramOperations.setSlot(
      SmpDiagramOperations.createDiagram('Legacy diagram', [path]),
      { column: 0, lane: SmpLanes.A, pathId: path.id },
      block,
    );

    const parsed = SmpDiagramValidation.parseDiagram(JSON.parse(SmpDiagramSerialization.serializeDiagram(diagram)) as unknown);

    expect(parsed.errors).toEqual([]);
    expect(parsed.diagram?.paths[0].lanes[SmpLanes.A][0]?.tag).toBeUndefined();
  });
});
