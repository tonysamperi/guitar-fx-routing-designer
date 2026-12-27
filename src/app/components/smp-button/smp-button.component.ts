import { booleanAttribute, Component, input } from '@angular/core';
import { SmpButtonVariants } from './smp-button-variants.enum';

@Component({
  selector: 'smp-button',
  styleUrl: './smp-button.component.scss',
  templateUrl: './smp-button.component.html',
})
export class SmpButtonComponent {
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  readonly ariaHaspopup = input<string | null>(null, { alias: 'aria-haspopup' });

  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });

  readonly ariaPressed = input<boolean | null>(null, { alias: 'aria-pressed' });

  readonly disabled = input(!1, { transform: booleanAttribute });

  readonly title = input<string | null>(null);

  readonly type = input<HTMLButtonElement['type']>('button');

  readonly variant = input(SmpButtonVariants.Neutral);

  readonly variants = SmpButtonVariants;
}
