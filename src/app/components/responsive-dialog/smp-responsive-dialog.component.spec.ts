import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import { SmpResponsiveDialogComponent } from './smp-responsive-dialog.component';

@Component({
  imports: [SmpResponsiveDialogComponent],
  template: `
    <smp-responsive-dialog ariaLabel="Test dialog" [dragEnabled]="dragEnabled()" (closeRequested)="closeRequests++">
      <p>Projected content</p>
    </smp-responsive-dialog>
  `,
})
class SmpResponsiveDialogTestHostComponent {
  closeRequests = 0;

  dragEnabled = signal(!1);
}

describe('SmpResponsiveDialogComponent', () => {
  let fixture: ComponentFixture<SmpResponsiveDialogTestHostComponent>;

  afterEach(() => vi.useRealTimers());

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

  it('shows an accessible drag handle only when enabled', () => {
    expect(fixture.nativeElement.querySelector('.responsive-dialog-handle')).toBeNull();

    fixture.componentInstance.dragEnabled.set(!0);
    fixture.detectChanges();

    const handle = fixture.nativeElement.querySelector('.responsive-dialog-handle') as HTMLButtonElement;

    expect(handle.getAttribute('aria-label')).toContain('drag');
  });

  it('tracks a drag and closes after a fast downward swipe', () => {
    vi.useFakeTimers();
    fixture.componentInstance.dragEnabled.set(!0);
    fixture.detectChanges();

    const handle = fixture.nativeElement.querySelector('.responsive-dialog-handle') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;

    handle.dispatchEvent(createPointerEvent('pointerdown', 200, 1000));
    handle.dispatchEvent(createPointerEvent('pointermove', 260, 1070));
    fixture.detectChanges();

    expect(panel.style.getPropertyValue('--sheet-drag-offset')).toBe('60px');

    handle.dispatchEvent(createPointerEvent('pointerup', 260, 1080));
    vi.advanceTimersByTime(180);
    fixture.detectChanges();

    expect(fixture.componentInstance.closeRequests).toBe(1);
  });

  it('returns a short slow drag to its starting position', () => {
    fixture.componentInstance.dragEnabled.set(!0);
    fixture.detectChanges();

    const handle = fixture.nativeElement.querySelector('.responsive-dialog-handle') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;

    handle.dispatchEvent(createPointerEvent('pointerdown', 200, 1000));
    handle.dispatchEvent(createPointerEvent('pointermove', 240, 1200));
    handle.dispatchEvent(createPointerEvent('pointerup', 240, 1210));
    fixture.detectChanges();

    expect(panel.style.getPropertyValue('--sheet-drag-offset')).toBe('0px');
    expect(fixture.componentInstance.closeRequests).toBe(0);
  });

  it('keeps the panel within the top and bottom viewport edges while dragging', () => {
    fixture.componentInstance.dragEnabled.set(!0);
    fixture.detectChanges();

    const handle = fixture.nativeElement.querySelector('.responsive-dialog-handle') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    const bounds = new DOMRect(0, 100, 300, 400);

    expect(panel.classList.contains('responsive-dialog-panel--dragging-enabled')).toBe(!0);

    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(bounds);

    handle.dispatchEvent(createPointerEvent('pointerdown', 200, 1000));
    handle.dispatchEvent(createPointerEvent('pointermove', 80, 1100));
    fixture.detectChanges();

    expect(panel.style.getPropertyValue('--sheet-drag-offset')).toBe('-24px');

    handle.dispatchEvent(createPointerEvent('pointermove', 1300, 1200));
    fixture.detectChanges();

    expect(panel.style.getPropertyValue('--sheet-drag-offset')).toBe(`${window.innerHeight - bounds.top}px`);
  });
});

function createPointerEvent(type: string, clientY: number, timeStamp: number): Event {
  const event = new MouseEvent(type, { bubbles: !0, button: 0, cancelable: !0, clientY });

  Object.defineProperties(event, {
    isPrimary: { value: !0 },
    pointerId: { value: 1 },
    timeStamp: { value: timeStamp },
  });

  return event;
}
