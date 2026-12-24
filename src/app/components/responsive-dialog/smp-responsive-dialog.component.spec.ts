import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SmpResponsiveDialogComponent } from './smp-responsive-dialog.component';

@Component({
  imports: [SmpResponsiveDialogComponent],
  template: `
    <smp-responsive-dialog ariaLabel="Test dialog" (closeRequested)="closeRequests++">
      <p>Projected content</p>
    </smp-responsive-dialog>
  `,
})
class SmpResponsiveDialogTestHostComponent {
  closeRequests = 0;
}

describe('SmpResponsiveDialogComponent', () => {
  let fixture: ComponentFixture<SmpResponsiveDialogTestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SmpResponsiveDialogTestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(SmpResponsiveDialogTestHostComponent);
    fixture.detectChanges();
  });

  it('projects content into an accessible modal dialog', () => {
    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;

    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-label')).toBe('Test dialog');
    expect(dialog.textContent).toContain('Projected content');
  });

  it('requests closure when the backdrop is clicked', () => {
    const backdrop = fixture.nativeElement.querySelector('.responsive-dialog-dismiss') as HTMLButtonElement;

    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(fixture.componentInstance.closeRequests).toBe(1);
  });

  it('does not request closure when the dialog is clicked', () => {
    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;

    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(fixture.componentInstance.closeRequests).toBe(0);
  });

  it('requests closure when Escape is pressed', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));

    expect(fixture.componentInstance.closeRequests).toBe(1);
  });
});
