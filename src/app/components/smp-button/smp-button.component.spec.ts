import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SmpButtonComponent } from './smp-button.component';
import { SmpButtonVariants } from './smp-button-variants.enum';

@Component({
  imports: [SmpButtonComponent],
  template: `
    <smp-button
      aria-label="Save changes"
      aria-haspopup="menu"
      [aria-pressed]="pressed()"
      [disabled]="disabled()"
      [variant]="variant()"
      type="submit"
    >
      Save
    </smp-button>
  `,
})
class SmpButtonTestHostComponent {
  readonly disabled = input(!1);

  readonly pressed = input<boolean | null>(null);

  readonly variant = input(SmpButtonVariants.Primary);
}

describe('SmpButtonComponent', () => {
  let fixture: ComponentFixture<SmpButtonTestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SmpButtonTestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(SmpButtonTestHostComponent);
    fixture.detectChanges();
  });

  it('projects content into a native button with the requested type', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('submit');
    expect(button.textContent).toContain('Save');
  });

  it('applies each supported variant', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    Object.values(SmpButtonVariants).forEach((variant) => {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();

      expect(button.classList).toContain(`smp-button--${variant}`);
    });
  });

  it('forwards accessible labels and pressed state to the native button', () => {
    fixture.componentRef.setInput('pressed', !0);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBe('Save changes');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('sets the disabled state on the native button', () => {
    fixture.componentRef.setInput('disabled', !0);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(!0);
  });
});
