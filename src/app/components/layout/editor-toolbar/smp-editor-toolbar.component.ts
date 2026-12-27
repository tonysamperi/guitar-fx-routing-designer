import { Component, input, output } from '@angular/core';

@Component({
  host: { class: 'smp-editor-toolbar', role: 'group', 'aria-label': 'History' },
  selector: 'smp-editor-toolbar',
  styleUrl: './smp-editor-toolbar.component.scss',
  templateUrl: './smp-editor-toolbar.component.html',
})
export class SmpEditorToolbarComponent {
  readonly canRedo = input(!1);

  readonly canUndo = input(!1);

  readonly redoRequested = output<void>();

  readonly undoRequested = output<void>();

  readonly vertical = input(!1);

  readonly viewToggleRequested = output<void>();
}
