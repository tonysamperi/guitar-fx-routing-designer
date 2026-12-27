import { afterNextRender, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { SmpButtonComponent } from '../../../../components/smp-button/smp-button.component';
import { SmpButtonVariants } from '../../../../components/smp-button/smp-button-variants.enum';
import { SmpResponsiveDialogComponent } from '../../../../components/responsive-dialog/smp-responsive-dialog.component';
import { SmpBlockIconComponent } from '../block-icon/smp-block-icon.component';
import { SMP_CATEGORY_META } from '../../shared/registry/smp-categories';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SmpBlockCategories, SmpBlockKinds } from '../../shared/registry/smp-types';
import { SmpDiagramStore, SmpPaletteTargetKinds } from '../../services/smp-diagram-store.service';
import { SmpDom } from '../../shared/dom/smp-dom';

/** Quick-insert palette: search, category filter, keyboard navigation (arrows + Enter, Esc closes). */
@Component({
  host: { '(document:keydown)': 'onKey($event)' },
  imports: [SmpBlockIconComponent, SmpButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-palette-dialog',
  templateUrl: './smp-palette-dialog.component.html',
})
export class SmpPaletteDialogComponent {
  readonly active = signal(0);

  readonly categories = computed(() => SmpBlockRegistry.categoriesOf(this.kind()));

  readonly category = signal<SmpBlockCategories | null>(null);

  readonly kind = computed(() => {
    const t = this.store.palette();
    return t?.kind === SmpPaletteTargetKinds.Io ? t.blockKind : SmpBlockKinds.Process;
  });

  readonly meta = SMP_CATEGORY_META;

  readonly query = signal('');

  readonly results = computed(() => SmpBlockRegistry.searchDefs({ category: this.category(), kind: this.kind(), text: this.query() }));

  readonly searchHint = computed(() => {
    const kind = this.kind();
    return kind === SmpBlockKinds.Input ? 'Search inputs…' : kind === SmpBlockKinds.Output ? 'Search outputs…' : 'Search blocks, split, merge…';
  });

  readonly store = inject(SmpDiagramStore);

  readonly title = computed(() => {
    const kind = this.kind();
    return kind === SmpBlockKinds.Input ? 'Input' : kind === SmpBlockKinds.Output ? 'Output' : 'Block';
  });

  readonly variants = SmpButtonVariants;

  private readonly _input = viewChild.required<ElementRef<HTMLInputElement>>('search');

  constructor() {
    afterNextRender(() => this._input().nativeElement.focus());
  }

  onKey(ev: KeyboardEvent): void {
    const count = this.results().length;
    switch (ev.key) {
      case 'ArrowDown':
        ev.preventDefault();
        this.active.set(count ? (this.active() + 1) % count : 0);
        break;
      case 'ArrowUp':
        ev.preventDefault();
        this.active.set(count ? (this.active() - 1 + count) % count : 0);
        break;
      case 'Enter': {
        ev.preventDefault();
        const def = this.results()[this.active()];
        if (def) {
          this.store.pick(def.id);
        }
        break;
      }
    }
  }

  pick(defId: string): void {
    this.store.pick(defId);
  }

  setCategory(c: SmpBlockCategories | null): void {
    this.category.set(c);
    this.active.set(0);
  }

  setQuery(ev: Event): void {
    this.query.set(SmpDom.inputValue(ev));
    this.active.set(0);
  }
}
