import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SmpButtonVariants } from '../smp-button/smp-button-variants.enum';
import { SmpCloseButtonComponent } from './smp-close-button.component';

@Component({
  imports: [SmpCloseButtonComponent],
  template: '<smp-close-button aria-label="Close dialog" title="Close dialog" [variant]="variant()" (closeRequested)="onClose()" />',
})
class SmpCloseButtonTestHostComponent {
  closeCount = 0;

  readonly variant = input(SmpButtonVariants.Neutral);

  onClose(): void {
    this.closeCount += 1;
  }
}

describe('SmpCloseButtonComponent', () => {
  let fixture: ComponentFixture<SmpCloseButtonTestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SmpCloseButtonTestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(SmpCloseButtonTestHostComponent);
    fixture.detectChanges();
  });

  it('renders the accessible close button with the requested variant', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBe('Close dialog');
    expect(button.title).toBe('Close dialog');
    expect(button.textContent).toContain('✕');
    expect(button.classList).toContain('smp-button--neutral');

    fixture.componentRef.setInput('variant', SmpButtonVariants.Primary);
    fixture.detectChanges();

    expect(button.classList).toContain('smp-button--primary');
  });

  it('emits closeRequested when activated', () => {
    fixture.nativeElement.querySelector('button').click();

    expect(fixture.componentInstance.closeCount).toBe(1);
  });
});
