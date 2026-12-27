import { Component, input, output } from '@angular/core';
import { SmpButtonComponent } from '../smp-button/smp-button.component';
import { SmpButtonVariants } from '../smp-button/smp-button-variants.enum';

@Component({
  imports: [SmpButtonComponent],
  selector: 'smp-close-button',
  templateUrl: './smp-close-button.component.html',
})
export class SmpCloseButtonComponent {
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });

  readonly closeRequested = output<void>();

  readonly title = input<string | null>(null);

  readonly variant = input(SmpButtonVariants.Neutral);
}
