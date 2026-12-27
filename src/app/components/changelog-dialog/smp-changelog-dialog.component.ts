import { Component, output } from '@angular/core';
import { SmpCloseButtonComponent } from '../smp-close-button/smp-close-button.component';
import { SmpResponsiveDialogComponent } from '../responsive-dialog/smp-responsive-dialog.component';
import { SMP_CHANGELOG } from '../../shared/app/smp-changelog.const';
import { SMP_APP_VERSION } from '../../shared/app/smp-app-version.const';

@Component({
  imports: [SmpCloseButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-changelog-dialog',
  styleUrl: './smp-changelog-dialog.component.scss',
  templateUrl: './smp-changelog-dialog.component.html',
})
export class SmpChangelogDialogComponent {
  readonly closeRequested = output<void>();

  readonly entries = SMP_CHANGELOG;

  readonly version = SMP_APP_VERSION;
}
