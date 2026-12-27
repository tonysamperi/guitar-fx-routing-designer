import { Component, input } from '@angular/core';

@Component({
  host: { class: 'smp-header', role: 'banner' },
  selector: 'smp-header',
  styleUrl: './smp-header.component.scss',
  templateUrl: './smp-header.component.html',
})
export class SmpHeaderComponent {
  readonly glyphBottom = input('');

  readonly glyphTop = input('');

  readonly subtitle = input('');

  readonly title = input.required<string>();
}
