import { Component, input, output } from '@angular/core';

@Component({
  host: { '(document:keydown.escape)': 'requestClose()' },
  selector: 'smp-responsive-dialog',
  styleUrl: './smp-responsive-dialog.component.scss',
  templateUrl: './smp-responsive-dialog.component.html',
})
export class SmpResponsiveDialogComponent {
  readonly ariaLabel = input.required<string>();

  readonly closeRequested = output<void>();

  readonly dialogWidth = input('440px');

  requestClose(): void {
    this.closeRequested.emit();
  }
}
