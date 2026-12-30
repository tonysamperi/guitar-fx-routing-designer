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
      filter: null,
      ring: {
        height: `${SMP_GEOMETRY.cardH + 3}`,
        stroke: '#2340FF',
        strokeWidth: '4',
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

    const body = fixture.nativeElement.querySelector('rect[data-card-body]') as SVGRectElement;
    const iconFace = fixture.nativeElement.querySelector('rect[data-card-icon-face]') as SVGRectElement;
    const selectionRing = fixture.nativeElement.querySelector('rect[data-ui]') as SVGRectElement | null;

    expect(body.getAttribute('fill')).toBe(bodyFill);
    expect(body.getAttribute('stroke')).toBe('#1A120C');
    expect(iconFace.getAttribute('fill')).toBe(faceFill);
    expect(iconFace.getAttribute('stroke')).toBe('#FFD23F');
    expect(iconFace.getAttribute('x')).toBe('-42');
    expect(iconFace.getAttribute('width')).toBe('80');
    expect(iconFace.getAttribute('stroke-width')).toBe('4');
    expect(fixture.nativeElement.querySelector('g[data-card-content]').getAttribute('filter')).toBe(filter);
    expect(selectionRing?.getAttribute('x')).toBe(ring?.x);
    expect(selectionRing?.getAttribute('y')).toBe(ring?.y);
    expect(selectionRing?.getAttribute('width')).toBe(ring?.width);
    expect(selectionRing?.getAttribute('height')).toBe(ring?.height);
    expect(selectionRing?.getAttribute('stroke')).toBe(ring?.stroke);
    expect(selectionRing?.getAttribute('stroke-width')).toBe(ring?.strokeWidth);
    expect(selectionRing?.hasAttribute('stroke-dasharray') ?? !1).toBe(!1);
  });

  it.each([
    { bypassed: !1, fill: '#E0523C', opacity: null },
    { bypassed: !0, fill: '#70291E', opacity: '0.4' },
  ])('renders bypassed state without a strike-through with bypassed=$bypassed', async ({ bypassed, fill, opacity }) => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', { ...SmpBlockRegistry.createBlock('fx:dynamics'), bypassed });
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.detectChanges();

    const indicator = fixture.nativeElement.querySelector('[data-bypass-indicator]') as SVGCircleElement;

    expect(fixture.nativeElement.getAttribute('opacity')).toBe(opacity);
    expect(indicator.getAttribute('fill')).toBe(fill);
    expect(fixture.nativeElement.querySelector('line')).toBeNull();
  });

  it.each([!1, !0])('renders the optional Figma tag consistently when selected=%s', async (selected) => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', { ...SmpBlockRegistry.createBlock('fx:distortion'), tag: 'fuzz' });
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', selected);
    fixture.detectChanges();

    const tag = fixture.nativeElement.querySelector('g[data-tag]') as SVGGElement;
    const tagStep = fixture.nativeElement.querySelector('g[data-tag-selection]');
    const cardStep = fixture.nativeElement.querySelector('g[data-card-selection]');
    const tagRect = tag.querySelector('rect') as SVGRectElement;
    const tagText = tag.querySelector('text') as SVGTextElement;

    expect(tagStep !== null).toBe(selected);
    expect(cardStep !== null).toBe(selected);
    expect(tag.getAttribute('transform')).toBe(`translate(${-SMP_GEOMETRY.cardW / 2 - 8} ${-SMP_GEOMETRY.cardH / 2 - 12.2322})`);
    expect(tagText.textContent?.trim()).toBe('FUZZ');
    expect(tagText.getAttribute('font-family')).toBe("'JetBrains Mono', monospace");
    expect(tagText.getAttribute('font-size')).toBe('9');
    expect(tagText.getAttribute('font-weight')).toBe('700');
    expect(tagText.getAttribute('fill')).toBe('#FFFFFF');
    expect(tagText.getAttribute('text-anchor')).toBe('middle');
    expect(tagText.getAttribute('x')).toBe('18.55049');
    expect(tagRect.getAttribute('x')).toBe('0.80049');
    expect(tagRect.getAttribute('y')).toBe('3.27685');
    expect(tagRect.getAttribute('width')).toBe('35.5');
    expect(tagRect.getAttribute('height')).toBe('17.5');
    expect(tagRect.getAttribute('transform')).toBe('rotate(-4 0.80049 3.27685)');
    expect(tagRect.getAttribute('fill')).toBe('#E0523C');
    expect(tagRect.getAttribute('stroke')).toBe('#1A120C');
    expect(tagRect.getAttribute('stroke-width')).toBe('1.5');
  });

  it('does not render a tag badge when the block has no tag', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('fx:distortion'));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('g[data-tag]')).toBeNull();
  });

  it('renders a card-shaped blue selection step behind the selected card without a tag', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('fx:distortion'));
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', !0);
    fixture.detectChanges();

    const cardStep = fixture.nativeElement.querySelector('g[data-card-selection]') as SVGGElement | null;
    const cardContent = fixture.nativeElement.querySelector('g[data-card-content]') as SVGGElement;

    expect(cardStep !== null).toBe(!0);
    expect(cardStep?.getAttribute('transform')).toBe('translate(5 2)');
    expect(cardStep?.querySelector('rect')?.getAttribute('x')).toBe(`${-SMP_GEOMETRY.cardW / 2}`);
    expect(cardStep?.querySelector('rect')?.getAttribute('y')).toBe(`${-SMP_GEOMETRY.cardH / 2}`);
    expect(cardStep?.querySelector('rect')?.getAttribute('width')).toBe(`${SMP_GEOMETRY.cardW}`);
    expect(cardStep?.querySelector('rect')?.getAttribute('height')).toBe(`${SMP_GEOMETRY.cardH}`);
    expect(cardStep?.querySelector('rect')?.getAttribute('rx')).toBe('2');
    expect(cardStep?.querySelector('rect')?.getAttribute('fill')).toBe('#2340FF');
    expect(cardStep !== null && !!(cardStep.compareDocumentPosition(cardContent) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(!0);
  });

  it('keeps the selected frame at the standard bounds with or without a tag', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', { ...SmpBlockRegistry.createBlock('fx:distortion'), tag: 'FUZZ' });
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', !0);
    fixture.detectChanges();

    const selectionRing = fixture.nativeElement.querySelector('rect[data-ui]') as SVGRectElement;

    expect(selectionRing.getAttribute('x')).toBe(`${-SMP_GEOMETRY.cardW / 2 - 1.5}`);
    expect(selectionRing.getAttribute('y')).toBe(`${-SMP_GEOMETRY.cardH / 2 - 1.5}`);
    expect(selectionRing.getAttribute('width')).toBe(`${SMP_GEOMETRY.cardW + 3}`);
    expect(selectionRing.getAttribute('height')).toBe(`${SMP_GEOMETRY.cardH + 3}`);

    fixture.componentRef.setInput('block', SmpBlockRegistry.createBlock('fx:distortion'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('g[data-tag-selection]')).toBeNull();
    expect(selectionRing.getAttribute('x')).toBe(`${-SMP_GEOMETRY.cardW / 2 - 1.5}`);
    expect(selectionRing.getAttribute('y')).toBe(`${-SMP_GEOMETRY.cardH / 2 - 1.5}`);
    expect(selectionRing.getAttribute('width')).toBe(`${SMP_GEOMETRY.cardW + 3}`);
    expect(selectionRing.getAttribute('height')).toBe(`${SMP_GEOMETRY.cardH + 3}`);
  });

  it('adds a tag-shaped blue step behind the selected card', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockCardComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockCardComponent> = TestBed.createComponent(SmpBlockCardComponent);
    fixture.componentRef.setInput('block', { ...SmpBlockRegistry.createBlock('fx:distortion'), tag: 'FUZZ' });
    fixture.componentRef.setInput('x', 0);
    fixture.componentRef.setInput('y', 0);
    fixture.componentRef.setInput('selected', !0);
    fixture.detectChanges();

    const tagStep = fixture.nativeElement.querySelector('g[data-tag-selection]') as SVGGElement;
    const stepShape = tagStep.querySelector('rect') as SVGRectElement;
    const cardContent = fixture.nativeElement.querySelector('g[data-card-content]') as SVGGElement;
    const precedingCard = !!(tagStep.compareDocumentPosition(cardContent) & Node.DOCUMENT_POSITION_FOLLOWING);

    expect(tagStep.getAttribute('transform')).toBe(`translate(${-SMP_GEOMETRY.cardW / 2 - 3} ${-SMP_GEOMETRY.cardH / 2 - 10.2322})`);
    expect(stepShape.getAttribute('x')).toBe('0.25');
    expect(stepShape.getAttribute('y')).toBe('3.27685');
    expect(stepShape.getAttribute('width')).toBe('35.5');
    expect(stepShape.getAttribute('height')).toBe('17.5');
    expect(stepShape.getAttribute('transform')).toBe('rotate(-4 0.80049 3.27685)');
    expect(stepShape.getAttribute('fill')).toBe('#2340FF');
    expect(stepShape.getAttribute('stroke')).toBe('none');
    expect(stepShape.hasAttribute('stroke-width')).toBe(!1);
    expect(precedingCard).toBe(!0);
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

    const iconFace = fixture.nativeElement.querySelector('rect[data-card-icon-face]') as SVGRectElement;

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
