import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SmpDiagramOperations } from '../../shared/diagram/smp-diagram';
import { SmpLanes, SmpSelectionKinds } from '../../shared/diagram/smp-types';
import { SmpDiagramStore } from '../../services/smp-diagram-store.service';
import { SmpInspectorComponent } from './smp-inspector.component';

describe('SmpInspectorComponent block tags', () => {
  it('updates and clears the dedicated block tag field', async () => {
    await TestBed.configureTestingModule({ imports: [SmpInspectorComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpInspectorComponent> = TestBed.createComponent(SmpInspectorComponent);
    const store = TestBed.inject(SmpDiagramStore);
    const path = SmpDiagramOperations.createPath(
      'Path 1',
      SmpBlockRegistry.createBlock('in:guitar'),
      SmpBlockRegistry.createBlock('out:quarter'),
      SmpBlockRegistry.createBlock('out:quarter'),
    );
    const block = SmpBlockRegistry.createBlock('fx:distortion', { id: 'fx-fuzz' });
    const diagram = SmpDiagramOperations.setSlot(
      SmpDiagramOperations.createDiagram('Tag inspector test', [path]),
      { column: 0, lane: SmpLanes.A, pathId: path.id },
      block,
    );
    store.load(diagram);
    store.select(SmpSelectionKinds.Block, block.id);
    fixture.detectChanges();

    const tagInput = fixture.nativeElement.querySelector('input[placeholder="e.g. FUZZ"]') as HTMLInputElement;

    expect(tagInput).not.toBeNull();
    tagInput.value = 'FUZZ';
    tagInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(store.diagram().paths[0].lanes[SmpLanes.A][0]?.tag).toBe('FUZZ');

    tagInput.value = '';
    tagInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(store.diagram().paths[0].lanes[SmpLanes.A][0]?.tag).toBeUndefined();
  });
});
