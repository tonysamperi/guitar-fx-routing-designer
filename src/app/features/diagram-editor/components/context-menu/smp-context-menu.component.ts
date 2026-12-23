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

  run(item: SmpMenuItem): void {
    if (item.checked === undefined) {
      this.close();
    }
    item.run();
  }
}
