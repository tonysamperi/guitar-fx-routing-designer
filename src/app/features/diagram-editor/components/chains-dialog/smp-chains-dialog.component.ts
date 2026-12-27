import { Component, computed, inject, signal } from '@angular/core';
import { SmpCloseButtonComponent } from '../../../../components/smp-close-button/smp-close-button.component';
import { SmpButtonComponent } from '../../../../components/smp-button/smp-button.component';
import { SmpButtonVariants } from '../../../../components/smp-button/smp-button-variants.enum';
import { SmpResponsiveDialogComponent } from '../../../../components/responsive-dialog/smp-responsive-dialog.component';
import { SmpLibraryStore } from '../../services/smp-library-store.service';
import { SmpDom } from '../../shared/dom/smp-dom';

/** "My chains": every saved diagram, searchable. Opening one replaces the edited chain. */
@Component({
  imports: [SmpCloseButtonComponent, SmpButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-chains-dialog',
  templateUrl: './smp-chains-dialog.component.html',
})
export class SmpChainsDialogComponent {
  readonly items = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.lib
      .diagrams()
      .filter((d) => !q || [d.name, d.description, ...d.tags].some((t) => t.toLowerCase().includes(q)));
  });

  readonly lib = inject(SmpLibraryStore);

  readonly query = signal('');

  readonly variants = SmpButtonVariants;

  confirmRemove(id: string, name: string): void {
    if (confirm(`Delete "${name}"?`)) {
      this.lib.remove(id);
    }
  }

  date(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString();
  }

  setQuery(ev: Event): void {
    this.query.set(SmpDom.inputValue(ev));
  }
}
