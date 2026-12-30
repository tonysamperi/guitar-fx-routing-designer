import { Component, input, output } from '@angular/core';
import { SmpSelectionKinds } from '../../shared/diagram/smp-types';

interface SignalPathJunction {
  id: string;
  kind: SmpSelectionKinds;
  pathId: string;
  x: number;
  y: number;
}

interface SignalPathWire {
  d: string;
  jacks: { x: number; y: number }[];
  key: string;
  stereo: boolean;
}

interface JunctionContextMenuEvent {
  event: MouseEvent;
  junction: SignalPathJunction;
}

interface JunctionPointerDownEvent {
  event: PointerEvent;
  junction: SignalPathJunction;
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- The renderer must use an SVG group as its host.
  selector: 'g[smpSignalPathRenderer]',
  templateUrl: './smp-signal-path-renderer.component.html',
})
export class SmpSignalPathRendererComponent {
  readonly junctionContextMenu = output<JunctionContextMenuEvent>();

  readonly junctionPointerDown = output<JunctionPointerDownEvent>();

  readonly junctions = input.required<SignalPathJunction[]>();

  readonly selectedId = input<string | null>(null);

  readonly wires = input.required<SignalPathWire[]>();

  onJunctionContextMenu(event: MouseEvent, junction: SignalPathJunction): void {
    this.junctionContextMenu.emit({ event, junction });
  }

  onJunctionPointerDown(event: PointerEvent, junction: SignalPathJunction): void {
    this.junctionPointerDown.emit({ event, junction });
  }
}
