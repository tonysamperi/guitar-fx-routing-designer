import { SmpItem } from './smp-item.type';
import { SmpBlockInstance } from './smp-block-instance.model';
import { SmpBlockRegistry } from '../registry/smp-registry';

export class SmpBranch {
  constructor(readonly items: readonly SmpItem[] = [], readonly output?: SmpBlockInstance) {}

  at(index: number): SmpItem | undefined {
    return this.items[index];
  }

  get blocks(): readonly SmpBlockInstance[] {
    return this.items.filter((item): item is SmpBlockInstance => SmpBranch.isBlock(item));
  }

  get empty(): boolean {
    return this.items.length === 0;
  }

  insert(index: number, item: SmpItem): SmpBranch {
    return new SmpBranch([...this.items.slice(0, index), item, ...this.items.slice(index)], this.output);
  }

  move(from: number, to: number): SmpBranch {
    const item = this.at(from);
    if (!item || from === to) {
      return this;
    }
    const remaining = this.remove(from).items;
    const index = Math.max(0, Math.min(to, remaining.length));
    return new SmpBranch([...remaining.slice(0, index), item, ...remaining.slice(index)], this.output);
  }

  remove(index: number): SmpBranch {
    return new SmpBranch([...this.items.slice(0, index), ...this.items.slice(index + 1)], this.output);
  }

  withOutput(output: SmpBlockInstance | undefined): SmpBranch {
    return new SmpBranch(this.items, output);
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
