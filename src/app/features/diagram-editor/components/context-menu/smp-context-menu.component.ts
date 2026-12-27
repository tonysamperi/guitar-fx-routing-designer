import { Component, computed, inject } from '@angular/core';
import { SmpDiagramStore, SmpMenuItem } from '../../services/smp-diagram-store.service';

/** Custom context menu rendered from `DiagramStore.menu`. Closes on outside click, Escape, scroll or resize. */
@Component({
  host: {
    '(document:keydown.escape)': 'close()',
    '(window:blur)': 'close()',
    '(window:resize)': 'close()',
  },
  selector: 'smp-context-menu',
  templateUrl: './smp-context-menu.component.html',
})
export class SmpContextMenuComponent {
  /** Keeps the menu inside the viewport (approximate menu size). */
  readonly pos = computed(() => {
    const m = this.store.menu();
    if (!m) {
      return { x: 0, y: 0 };
    }
    const w = 220;
    const h = m.items.length * 32 + 16;
    return { x: Math.min(m.x, window.innerWidth - w - 8), y: Math.min(m.y, window.innerHeight - h - 8) };
  });

  readonly store = inject(SmpDiagramStore);

  close(): void {
    this.store.menu.set(null);
  }

  onBackdropContextMenu(ev: MouseEvent): void {
    ev.preventDefault();
    ev.stopPropagation();
    this._forwardContextMenu(ev);
  }

  onBackdropPointerDown(ev: PointerEvent): void {
    if (ev.button !== 0) {
      ev.preventDefault();
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();
    this._forwardClick(ev);
  }

  run(item: SmpMenuItem): void {
    if (item.checked === undefined) {
      this.close();
    }
    item.run();
  }

  private _forwardClick(ev: PointerEvent): void {
    if (!this.store.menu()) {
      return;
    }
    this.close();
    const target = this._targetAt(ev.clientX, ev.clientY);
    if (!target) {
      return;
    }
    const init: PointerEventInit = {
      bubbles: !0,
      button: 0,
      buttons: 1,
      cancelable: !0,
      clientX: ev.clientX,
      clientY: ev.clientY,
      composed: !0,
      pointerId: ev.pointerId,
      pointerType: ev.pointerType,
      view: window,
    };
    target.dispatchEvent(new PointerEvent('pointerdown', init));
    target.dispatchEvent(new PointerEvent('pointerup', { ...init, buttons: 0 }));
    target.dispatchEvent(new MouseEvent('click', { ...init, detail: 1 }));
  }

  private _forwardContextMenu(ev: MouseEvent): void {
    if (!this.store.menu()) {
      return;
    }
    this.close();
    const target = this._targetAt(ev.clientX, ev.clientY);
    if (!target) {
      return;
    }
    target.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: !0,
        button: 2,
        buttons: 2,
        cancelable: !0,
        clientX: ev.clientX,
        clientY: ev.clientY,
        composed: !0,
        view: window,
      }),
    );
  }

  private _targetAt(x: number, y: number): Element | null {
    const target = document.elementsFromPoint(x, y).find((el) => !el.closest('.ctx-backdrop') && !el.closest('.ctx'));
    return target instanceof Element ? target : null;
  }
}
