import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SmpSelectionKinds } from '../../shared/diagram/smp-types';
import { SmpSignalPathRendererComponent } from './smp-signal-path-renderer.component';

@Component({
  imports: [SmpSignalPathRendererComponent],
  template: '<svg><svg:g smpSignalPathRenderer [junctions]="junctions" [wires]="wires"><svg:g class="ins" /></svg:g></svg>',
})
class SmpSignalPathRendererHostComponent {
  readonly junctions = [{ id: 'split-1', kind: SmpSelectionKinds.Split, pathId: 'path-1', x: 30, y: 40 }];

  readonly wires = [{ d: 'M1 2L3 4', jacks: [], key: 'wire-1', stereo: !1 }];
}

describe('SmpSignalPathRendererComponent', () => {
  it('preserves the mono and stereo wire presentation and selected junction styling', async () => {
    await TestBed.configureTestingModule({ imports: [SmpSignalPathRendererComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpSignalPathRendererComponent> = TestBed.createComponent(SmpSignalPathRendererComponent);
    fixture.componentRef.setInput('junctions', [
      { id: 'split-1', kind: SmpSelectionKinds.Split, pathId: 'path-1', x: 30, y: 40 },
      { id: 'merge-1', kind: SmpSelectionKinds.Merge, pathId: 'path-1', x: 50, y: 60 },
    ]);
    fixture.componentRef.setInput('selectedId', 'split-1');
    fixture.componentRef.setInput('wires', [
      { d: 'M1 2L3 4', jacks: [], key: 'mono', stereo: !1 },
      { d: 'M5 6L7 8', jacks: [], key: 'stereo', stereo: !0 },
    ]);
    fixture.detectChanges();

    const host = fixture.nativeElement as SVGGElement;
    const paths = host.querySelectorAll('path');
    const junctions = host.querySelectorAll('g.node');
    const selectedCircle = junctions.item(0).querySelector('circle') as SVGCircleElement;
    const standardCircle = junctions.item(1).querySelector('circle') as SVGCircleElement;

    expect(paths).toHaveLength(6);
    expect(paths.item(0).getAttribute('d')).toBe('M1 2L3 4');
    expect(paths.item(0).getAttribute('stroke')).toBe('#FDE152');
    expect(paths.item(0).getAttribute('stroke-width')).toBe('3');
    expect(paths.item(1).getAttribute('stroke')).toBe('#000000');
    expect(paths.item(1).getAttribute('stroke-opacity')).toBe('0.35');
    expect(paths.item(1).getAttribute('stroke-dasharray')).toBe('1 6');
    expect(paths.item(1).getAttribute('stroke-dashoffset')).toBe('1');
    expect(paths.item(2).getAttribute('transform')).toBe('translate(0 -3)');
    expect(paths.item(3).getAttribute('transform')).toBe('translate(0 -3)');
    expect(paths.item(4).getAttribute('transform')).toBe('translate(0 3)');
    expect(paths.item(5).getAttribute('transform')).toBe('translate(0 3)');
    expect(selectedCircle.getAttribute('cx')).toBe('30');
    expect(selectedCircle.getAttribute('cy')).toBe('40');
    expect(selectedCircle.getAttribute('r')).toBe('6');
    expect(selectedCircle.getAttribute('fill')).toBe('#FDE152');
    expect(selectedCircle.getAttribute('stroke')).toBe('#2340FF');
    expect(standardCircle.getAttribute('fill')).toBe('#FDE152');
    expect(standardCircle.getAttribute('stroke')).toBe('#1A120C');
    expect(junctions.item(0).querySelector('text')).toBeNull();
  });

  it('forwards junction pointer and context-menu events with the original junction', async () => {
    await TestBed.configureTestingModule({ imports: [SmpSignalPathRendererComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpSignalPathRendererComponent> = TestBed.createComponent(SmpSignalPathRendererComponent);
    const junctionValue = { id: 'merge-1', kind: SmpSelectionKinds.Merge, pathId: 'path-1', x: 12, y: 14 };
    fixture.componentRef.setInput('junctions', [junctionValue]);
    fixture.componentRef.setInput('wires', []);
    fixture.detectChanges();

    let pointerPayload: { event: Event; junction: { id: string } } | undefined;
    let contextPayload: { event: Event; junction: { id: string } } | undefined;
    fixture.componentInstance.junctionPointerDown.subscribe((payload) => (pointerPayload = payload));
    fixture.componentInstance.junctionContextMenu.subscribe((payload) => (contextPayload = payload));

    const pointerDown = new Event('pointerdown', { bubbles: !0 });
    const contextMenu = new MouseEvent('contextmenu', { bubbles: !0 });
    const junction = fixture.nativeElement.querySelector('g.node') as SVGGElement;
    junction.dispatchEvent(pointerDown);
    junction.dispatchEvent(contextMenu);

    expect(pointerPayload?.event).toBe(pointerDown);
    expect(pointerPayload?.junction).toBe(junctionValue);
    expect(contextPayload?.event).toBe(contextMenu);
    expect(contextPayload?.junction).toBe(junctionValue);
  });

  it('renders Figma jack dots at the calculated wire endpoints', async () => {
    await TestBed.configureTestingModule({ imports: [SmpSignalPathRendererComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpSignalPathRendererComponent> = TestBed.createComponent(SmpSignalPathRendererComponent);
    fixture.componentRef.setInput('junctions', []);
    fixture.componentRef.setInput('wires', [
      { d: 'M1 2L3 4', jacks: [{ x: 12, y: 14 }, { x: 36, y: 44 }], key: 'wire-1', stereo: !1 },
    ]);
    fixture.detectChanges();

    const jacks = fixture.nativeElement.querySelectorAll('circle.jack');

    expect(jacks).toHaveLength(2);
    expect(jacks.item(0).getAttribute('cx')).toBe('12');
    expect(jacks.item(0).getAttribute('cy')).toBe('14');
    expect(jacks.item(0).getAttribute('r')).toBe('6');
    expect(jacks.item(0).getAttribute('fill')).toBe('#FDE152');
    expect(jacks.item(0).getAttribute('stroke')).toBe('#1A120C');
    expect(jacks.item(0).getAttribute('stroke-width')).toBe('2');
    expect(jacks.item(1).getAttribute('cx')).toBe('36');
    expect(jacks.item(1).getAttribute('cy')).toBe('44');
  });

  it('keeps projected insert markers between wires and junctions', async () => {
    await TestBed.configureTestingModule({ imports: [SmpSignalPathRendererHostComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpSignalPathRendererHostComponent> = TestBed.createComponent(SmpSignalPathRendererHostComponent);
    fixture.detectChanges();

    const wire = fixture.nativeElement.querySelector('path') as SVGPathElement;
    const insert = fixture.nativeElement.querySelector('.ins') as SVGGElement;
    const junction = fixture.nativeElement.querySelector('g.node') as SVGGElement;

    expect(wire.compareDocumentPosition(insert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(insert.compareDocumentPosition(junction) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
