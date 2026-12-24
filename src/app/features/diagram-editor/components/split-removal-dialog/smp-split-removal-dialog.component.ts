import { Component, inject } from '@angular/core';
import { SmpResponsiveDialogComponent } from '../../../../components/responsive-dialog/smp-responsive-dialog.component';
import { SmpDiagramStore } from '../../services/smp-diagram-store.service';

@Component({
  imports: [SmpResponsiveDialogComponent],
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
