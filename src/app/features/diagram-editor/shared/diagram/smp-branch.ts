import { SmpItem } from './smp-item';
import { SmpBlockInstance } from './smp-block-instance.model';
import { SmpBlockRegistry } from '../registry/smp-registry';

export class SmpBranch {
  constructor(readonly items: readonly SmpItem[] = [], readonly output?: SmpBlockInstance) {}

  get blocks(): readonly SmpBlockInstance[] {
    return this.items.filter((item): item is SmpBlockInstance => SmpBranch.isBlock(item));
  }

  get empty(): boolean {
    return this.items.length === 0;
  }

  markerBoundaries(): readonly { boundary: number; column: number }[] {
    const blocks = this.items
      .map((item, column) => (SmpBranch.isBlock(item) ? { block: item, column } : null))
      .filter((item): item is { block: SmpBlockInstance; column: number } => !!item);
    const first = blocks.map(({ column }) => ({ boundary: column, column }));
    const last = blocks.at(-1);
    return last ? [...first, { boundary: last.column + 1, column: last.column }] : first;
  }

  private static isBlock(item: SmpItem): item is SmpBlockInstance {
    return !('branches' in item) && !SmpBlockRegistry.isRoutingDef(SmpBlockRegistry.findDef(item.defId));
  }
}
