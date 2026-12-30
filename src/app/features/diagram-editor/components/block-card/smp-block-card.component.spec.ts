import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SmpBlockCardComponent } from './smp-block-card.component';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SMP_GEOMETRY } from '../../shared/layout/smp-layout';

describe('SmpBlockCardComponent', () => {
  it.each([
    { outerStroke: '#1A120C', selected: !1 },
    { outerStroke: '#2340FF', selected: !0 },
  ])('keeps the category outline on the icon face when selected=$selected', async ({ outerStroke, selected }) => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('fx:dynamics'));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', selected);
    fixture.detectChanges();

    const rects = fixture.nativeElement.querySelectorAll('rect') as NodeListOf<SVGRectElement>;

    expect(rects.item(0).getAttribute('stroke')).toBe(outerStroke);
    expect(rects.item(1).getAttribute('stroke')).toBe('#FFD23F');
    expect(rects.item(1).getAttribute('x')).toBe('-42');
    expect(rects.item(1).getAttribute('width')).toBe('80');
    expect(rects.item(1).getAttribute('stroke-width')).toBe('4');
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
