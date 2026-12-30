import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SmpBlockCardComponent } from './smp-block-card.component';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SMP_GEOMETRY } from '../../shared/layout/smp-layout';

describe('SmpBlockCardComponent', () => {
  it.each([
    { bodyFill: '#F4F1EA', faceFill: '#1A120C', filter: null, ring: null, selected: !1 },
    {
      bodyFill: '#FDE152',
      faceFill: '#2B1A12',
      filter: 'drop-shadow(5px 5px 0 #2340FF)',
      ring: {
        height: `${SMP_GEOMETRY.cardH + 3}`,
        stroke: '#2340FF',
        strokeWidth: '3',
        width: `${SMP_GEOMETRY.cardW + 3}`,
        x: `${-SMP_GEOMETRY.cardW / 2 - 1.5}`,
        y: `${-SMP_GEOMETRY.cardH / 2 - 1.5}`,
      },
      selected: !0,
    },
  ])('renders the Figma tile state with selected=$selected', async ({ bodyFill, faceFill, filter, ring, selected }) => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('fx:dynamics'));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', selected);
    fixture.detectChanges();

    const rects = fixture.nativeElement.querySelectorAll('rect') as NodeListOf<SVGRectElement>;
    const body = rects.item(0);
    const iconFace = rects.item(1);
    const selectionRing = fixture.nativeElement.querySelector('rect[data-ui]') as SVGRectElement | null;

    expect(body.getAttribute('fill')).toBe(bodyFill);
    expect(body.getAttribute('stroke')).toBe('#1A120C');
    expect(iconFace.getAttribute('fill')).toBe(faceFill);
    expect(iconFace.getAttribute('stroke')).toBe('#FFD23F');
    expect(iconFace.getAttribute('x')).toBe('-42');
    expect(iconFace.getAttribute('width')).toBe('80');
    expect(iconFace.getAttribute('stroke-width')).toBe('4');
    expect(fixture.nativeElement.getAttribute('filter')).toBe(filter);
    expect(selectionRing?.getAttribute('x')).toBe(ring?.x);
    expect(selectionRing?.getAttribute('y')).toBe(ring?.y);
    expect(selectionRing?.getAttribute('width')).toBe(ring?.width);
    expect(selectionRing?.getAttribute('height')).toBe(ring?.height);
    expect(selectionRing?.getAttribute('stroke')).toBe(ring?.stroke);
    expect(selectionRing?.getAttribute('stroke-width')).toBe(ring?.strokeWidth);
    expect(selectionRing?.hasAttribute('stroke-dasharray') ?? !1).toBe(!1);
  });

  it.each([
    { blockId: 'fx:dynamics', color: '#FFD23F' },
    { blockId: 'fx:distortion', color: '#FF8A1F' },
    { blockId: 'fx:delay', color: '#A98BFF' },
    { blockId: 'fx:reverb', color: '#A98BFF' },
  ])('uses the Figma category color for $blockId', async ({ blockId, color }) => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock(blockId));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.detectChanges();

    const iconFace = fixture.nativeElement.querySelectorAll('rect').item(1) as SVGRectElement;

    expect(iconFace.getAttribute('stroke')).toBe(color);
  });

  it('scales the I/O glyph to the node boundary', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('in:guitar'));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.detectChanges();

    const icon = fixture.nativeElement.querySelector('g[smpIcon]') as SVGGElement;
    const expectedSize = (SMP_GEOMETRY.ioR * 58) / 27.4182;
    const expectedOffset = -(expectedSize * 28.6682) / 58;
    const transformValues = icon.getAttribute('transform')?.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];

    expect(transformValues[0]).toBeCloseTo(expectedOffset, 1);
    expect(transformValues[1]).toBeCloseTo(expectedOffset, 1);
    expect(transformValues[2]).toBeCloseTo(expectedSize / 24, 1);
  });
});
