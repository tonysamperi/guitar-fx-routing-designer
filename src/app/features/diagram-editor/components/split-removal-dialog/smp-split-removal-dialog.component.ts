import { Component, inject } from '@angular/core';
import { SmpDiagramStore } from '../../services/smp-diagram-store.service';

@Component({
  selector: 'smp-split-removal-dialog',
  templateUrl: './smp-split-removal-dialog.component.html',
})
export class SmpSplitRemovalDialogComponent {
  readonly store = inject(SmpDiagramStore);

  cancel(): void {
    this.store.cancelSplitRemoval();
  }

  choose(index: number): void {
    this.store.confirmSplitRemoval(index);
  }
}
