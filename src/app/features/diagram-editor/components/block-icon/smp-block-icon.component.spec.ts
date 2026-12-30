import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SmpBlockIconComponent } from './smp-block-icon.component';

describe('SmpBlockIconComponent', () => {
  it('does not apply legacy paint attributes to Figma sprite assets', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockIconComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockIconComponent> = TestBed.createComponent(SmpBlockIconComponent);
    fixture.componentRef.setInput('icon', 'block-amp');
    fixture.detectChanges();

    const host = fixture.nativeElement as SVGGElement;

    expect(host.getAttribute('fill')).toBeNull();
    expect(host.getAttribute('stroke')).toBeNull();
    expect(host.getAttribute('stroke-linecap')).toBeNull();
    expect(host.getAttribute('stroke-linejoin')).toBeNull();
    expect(host.getAttribute('stroke-width')).toBeNull();
    expect(host.getAttribute('transform')).toBe('translate(0 0) scale(1)');
    expect(host.querySelector('use')?.getAttribute('href')).toBe('/figma-icons/smp-block-icons.svg#block-amp');
  });

  it('keeps legacy paint attributes on the inline fallback group', async () => {
    await TestBed.configureTestingModule({ imports: [SmpBlockIconComponent] }).compileComponents();
    const fixture: ComponentFixture<SmpBlockIconComponent> = TestBed.createComponent(SmpBlockIconComponent);
    fixture.componentRef.setInput('icon', 'legacy-icon');
    fixture.detectChanges();

    const host = fixture.nativeElement as SVGGElement;
    const fallbackGroup = host.firstElementChild as SVGGElement;

    expect(host.getAttribute('stroke')).toBeNull();
    expect(fallbackGroup.getAttribute('stroke')).toBe('#e2e8f0');
    expect(fallbackGroup.getAttribute('fill')).toBe('none');
    expect(fallbackGroup.getAttribute('stroke-linecap')).toBe('round');
    expect(fallbackGroup.getAttribute('stroke-linejoin')).toBe('round');
    expect(fallbackGroup.getAttribute('stroke-width')).toBe('1.8');
  });
});