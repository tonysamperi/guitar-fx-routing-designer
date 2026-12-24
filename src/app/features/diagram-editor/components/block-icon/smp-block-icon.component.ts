import { Component, computed, input } from '@angular/core';
//
import { SmpIconRegistry } from '../../shared/registry/smp-icon-registry.class';

/** Vector icon drawn inside an <svg>: `<g smpIcon icon="amp" [size]="24" color="#fff" />`. */
@Component({
  host: {
    '[attr.stroke]': 'color()',
    '[attr.transform]': 'transform()',
    fill: 'none',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'stroke-width': '1.8',
  },
  selector: 'g[smpIcon]',
  templateUrl: './smp-block-icon.component.html',
})
export class SmpBlockIconComponent {
  readonly color = input('#e2e8f0');

  readonly icon = input.required<string>();

  readonly paths = computed(() => SmpIconRegistry.iconPaths(this.icon()));

  readonly size = input(24);

  readonly transform = computed(() => `translate(${this.x()} ${this.y()}) scale(${this.size() / 24})`);

  readonly x = input(0);

  readonly y = input(0);
}
