import { Component, ElementRef, input, OnDestroy, output, signal, ViewChild } from '@angular/core';

@Component({
  host: {
    '(document:keydown.escape)': 'requestClose()',
    '[class.smp-responsive-dialog--full-screen]': 'fullScreen()',
    '[class.smp-responsive-dialog--pass-through]': '!modal()',
  },
  selector: 'smp-responsive-dialog',
  styleUrl: './smp-responsive-dialog.component.scss',
  templateUrl: './smp-responsive-dialog.component.html',
})
export class SmpResponsiveDialogComponent implements OnDestroy {
  readonly ariaLabel = input.required<string>();

  readonly closeRequested = output<void>();

  readonly dialogWidth = input('440px');

  readonly dragEnabled = input(!1);

  readonly dragOffset = signal(0);

  readonly dragging = signal(!1);

  readonly fullScreen = input(!1);

  readonly modal = input(!0);

  @ViewChild('panel') panel?: ElementRef<HTMLElement>;

  readonly panelClass = input('');

  private _closeTimer: number | null = null;

  private _dragHeight = 0;

  private _dragPointerId: number | null = null;

  private _dragStartTime = 0;

  private _dragStartTop = 0;

  private _dragStartY = 0;

  private _hasDragged = !1;

  private _maxDownOffset = 0;

  private _suppressNextClick = !1;

  ngOnDestroy(): void {
    if (this._closeTimer !== null) {
      window.clearTimeout(this._closeTimer);
    }
  }

  onHandleClick(event: MouseEvent): void {
    if (this._suppressNextClick) {
      event.preventDefault();
      event.stopPropagation();
      this._suppressNextClick = !1;
      return;
    }

    this.requestClose();
  }

  onPointerCancel(event: PointerEvent): void {
    if (this._dragPointerId !== event.pointerId) {
      return;
    }

    this._suppressNextClick = !1;
    this._resetDrag();
  }

  onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this._closeTimer !== null) {
      return;
    }

    const panel = this.panel?.nativeElement;

    if (!panel) {
      return;
    }

    const bounds = panel.getBoundingClientRect();
    const handle = event.currentTarget as HTMLButtonElement;

    this._dragPointerId = event.pointerId;
    this._dragHeight = bounds.height;
    this._dragStartTime = event.timeStamp;
    this._dragStartTop = bounds.top;
    this._dragStartY = event.clientY;
    this._hasDragged = !1;
    this._maxDownOffset = Math.max(0, window.innerHeight - bounds.top);
    this.dragOffset.set(0);
    this.dragging.set(!0);
    event.preventDefault();

    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      this._dragPointerId = event.pointerId;
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (this._dragPointerId !== event.pointerId) {
      return;
    }

    const deltaY = event.clientY - this._dragStartY;

    this._hasDragged ||= Math.abs(deltaY) > 4;

    if (!this._hasDragged) {
      return;
    }

    this.dragOffset.set(this._clampDragOffset(deltaY));
    event.preventDefault();
  }

  onPointerUp(event: PointerEvent): void {
    if (this._dragPointerId !== event.pointerId) {
      return;
    }

    const deltaY = event.clientY - this._dragStartY;
    const duration = Math.max(1, event.timeStamp - this._dragStartTime);
    const shouldClose = this._hasDragged && this._isDismissGesture(deltaY, duration);

    this._dragPointerId = null;
    this._suppressNextClick = this._hasDragged;
    this._hasDragged = !1;
    this.dragging.set(!1);

    if (shouldClose) {
      this.dragOffset.set(this._maxDownOffset);
      this._closeTimer = window.setTimeout(() => {
        this._closeTimer = null;
        this.requestClose();
      }, 180);
      return;
    }

    this.dragOffset.set(0);
  }

  requestClose(): void {
    if (this._closeTimer !== null) {
      window.clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    this.closeRequested.emit();
  }

  private _clampDragOffset(deltaY: number): number {
    return Math.max(-Math.min(24, this._dragStartTop), Math.min(this._maxDownOffset, deltaY));
  }

  private _isDismissGesture(deltaY: number, duration: number): boolean {
    const distanceThreshold = Math.max(64, Math.min(140, this._dragHeight * 0.25));

    return deltaY >= distanceThreshold || (deltaY >= 24 && deltaY / duration >= 0.65);
  }

  private _resetDrag(): void {
    this._dragPointerId = null;
    this._hasDragged = !1;
    this.dragging.set(!1);
    this.dragOffset.set(0);
  }
}
