import { Component, input, output } from '@angular/core';
import { SmpFooterComponent } from '../footer/smp-footer.component';

@Component({
  imports: [SmpFooterComponent],
  host: { class: 'smp-editor-status-bar' },
  selector: 'smp-editor-status-bar',
  styleUrl: './smp-editor-status-bar.component.scss',
  templateUrl: './smp-editor-status-bar.component.html',
})
export class SmpEditorStatusBarComponent {
  readonly changelogRequested = output<void>();

  readonly helpRequested = output<void>();

  readonly version = input.required<string>();
}
