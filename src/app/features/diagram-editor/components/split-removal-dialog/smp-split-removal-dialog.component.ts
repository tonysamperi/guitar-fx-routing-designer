import { Component, inject } from '@angular/core';
import { SmpButtonComponent } from '../../../../components/smp-button/smp-button.component';
import { SmpButtonVariants } from '../../../../components/smp-button/smp-button-variants.enum';
import { SmpResponsiveDialogComponent } from '../../../../components/responsive-dialog/smp-responsive-dialog.component';
import { SmpDiagramStore } from '../../services/smp-diagram-store.service';

@Component({
  imports: [SmpButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-split-removal-dialog',
  templateUrl: './smp-split-removal-dialog.component.html',
})
export class SmpSplitRemovalDialogComponent {
  readonly store = inject(SmpDiagramStore);

  readonly variants = SmpButtonVariants;

  cancel(): void {
    this.store.cancelSplitRemoval();
  }

  choose(index: number): void {
    this.store.confirmSplitRemoval(index);
  }
}
