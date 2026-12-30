import { Component, computed, input } from '@angular/core';
import { SmpBlockInstance, SmpSignalModes } from '../../shared/diagram/smp-types';
import { SMP_CATEGORY_META, SMP_SIGNAL_COLORS } from '../../shared/registry/smp-categories';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SmpBlockKinds } from '../../shared/registry/smp-types';
import { SmpBlockIconComponent } from '../block-icon/smp-block-icon.component';
import { SMP_GEOMETRY } from '../../shared/layout/smp-layout';

/** One node: a processing tile or a circular I/O node, centred on (x, y). Presentation attributes only (export-safe). */
@Component({
  host: {
    '[attr.opacity]': 'opacity()',
    '[attr.pointer-events]': 'ghost() ? "none" : null',
    '[attr.transform]': 'transform()'
  },
  imports: [SmpBlockIconComponent],
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[smpBlockCard]',
  templateUrl: './smp-block-card.component.html'
})
export class SmpBlockCardComponent {
  readonly block = input.required<SmpBlockInstance>();

  readonly categoryLabel = computed(() => {
    const meta = SMP_CATEGORY_META[this.def().category];
    return (meta.abbr ?? meta.label).toUpperCase().slice(0, 4);
  });

  readonly color = computed(() => SMP_CATEGORY_META[this.def().category].color);

  readonly def = computed(() => SmpBlockRegistry.findDef(this.block().defId));

  readonly displayFont = '\'Archivo Black\', sans-serif';

  readonly geometry = SMP_GEOMETRY;

  readonly ghost = input(!1);

  readonly ioIconOffset = -(this.geometry.ioR * 28.6682) / 27.4182;

  readonly ioIconSize = (this.geometry.ioR * 58) / 27.4182;

  readonly isIo = computed(() => this.def().kind !== SmpBlockKinds.Process);

  readonly isNone = computed(() => this.def().id === 'in:none');

  readonly isOutput = computed(() => this.def().kind === SmpBlockKinds.Output);

  readonly isStereo = computed(() => this.block().signal === SmpSignalModes.Stereo);

  readonly monoFont = '\'JetBrains Mono\', monospace';

  readonly opacity = computed(() => (this.ghost() ? 0.85 : this.block().bypassed ? 0.4 : null));

  readonly selected = input(!1);

  readonly signalColor = computed(() => SMP_SIGNAL_COLORS[this.block().signal]);

  readonly tag = computed(() => this.block().tag?.trim() ?? '');

  readonly tagRectWidth = computed(() => Math.max(35.5, this.tag().length * 5.7 + 12.7));

  readonly tagStepTransform = computed(() => `translate(${-this.geometry.cardW / 2 - 3} ${-this.geometry.cardH / 2 - 10.2322})`);

  readonly title = computed(() => this.short(this.block().label.trim() || this.def().label, 13));

  readonly transform = computed(() => `translate(${this.x()} ${this.y()})`);

  readonly x = input.required<number>();

  readonly y = input.required<number>();

  short(text: string, max: number): string {
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  }
}
