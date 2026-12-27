import { Component, input, output } from '@angular/core';

@Component({
  host: { class: 'smp-zoom-controls', role: 'group', 'aria-label': 'Zoom' },
  selector: 'smp-zoom-controls',
  styleUrl: './smp-zoom-controls.component.scss',
  templateUrl: './smp-zoom-controls.component.html',
})
export class SmpZoomControlsComponent {
  readonly fitRequested = output<void>();

  readonly percent = input.required<number>();

  readonly zoom = input<number | null>(null);

  readonly zoomByRequested = output<number>();

  readonly zoomPercentChanged = output<Event>();
}
