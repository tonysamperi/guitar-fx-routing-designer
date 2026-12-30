import { Component, computed, input } from '@angular/core';
//
import { SmpIconRegistry } from '../../shared/registry/smp-icon-registry.class';

/** Figma block assets and legacy I/O vectors rendered inside an <svg>. */
@Component({
  host: {
    '[attr.transform]': 'transform()',
  },
  selector: 'g[smpIcon]',
  templateUrl: './smp-block-icon.component.html',
})
export class SmpBlockIconComponent {
  readonly assetHref = computed(() => SmpIconRegistry.iconAsset(this.icon()));

  readonly color = input('#e2e8f0');

  readonly icon = input.required<string>();

  readonly paths = computed(() => SmpIconRegistry.iconPaths(this.icon()));

  readonly size = input(24);

  readonly transform = computed(() => `translate(${this.x()} ${this.y()}) scale(${this.size() / 24})`);

  readonly x = input(0);

  readonly y = input(0);
}
