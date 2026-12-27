import { Component, output } from '@angular/core';
import { SmpButtonComponent } from '../smp-button/smp-button.component';
import { SmpButtonVariants } from '../smp-button/smp-button-variants.enum';
import { SmpResponsiveDialogComponent } from '../responsive-dialog/smp-responsive-dialog.component';
import { SMP_CHANGELOG } from '../../shared/app/smp-changelog.const';
import { SMP_APP_VERSION } from '../../shared/app/smp-app-version.const';

@Component({
  imports: [SmpButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-changelog-dialog',
  styleUrl: './smp-changelog-dialog.component.scss',
  templateUrl: './smp-changelog-dialog.component.html',
})
export class SmpChangelogDialogComponent {
  readonly closeRequested = output<void>();

  readonly entries = SMP_CHANGELOG;

  readonly variants = SmpButtonVariants;

  readonly version = SMP_APP_VERSION;
}
