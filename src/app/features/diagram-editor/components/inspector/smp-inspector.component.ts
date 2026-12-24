import { Component, computed, inject } from '@angular/core';
import { SmpBlockIconComponent } from '../block-icon/smp-block-icon.component';
import { SMP_MAX_PATHS, SmpDiagramOperations } from '../../shared/diagram/smp-diagram';
import { SmpIoRoles, SmpSelectionKinds, SmpSignalModes, SmpSplitKinds } from '../../shared/diagram/smp-types';
import { SMP_CATEGORY_META } from '../../shared/registry/smp-categories';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SmpBlockKinds } from '../../shared/registry/smp-types';
import { SmpDiagramStore } from '../../services/smp-diagram-store.service';
import { SmpDom } from '../../shared/dom/smp-dom';

const selectionTitles: Record<SmpSelectionKinds, string> = {
  [SmpSelectionKinds.Block]: 'Block',
  [SmpSelectionKinds.Io]: 'Input / Output',
  [SmpSelectionKinds.Merge]: 'Merge',
  [SmpSelectionKinds.Path]: 'Path',
  [SmpSelectionKinds.Split]: 'Split',
};

const blockTypeLabels: Partial<Record<SmpBlockKinds, string>> = {
  [SmpBlockKinds.Input]: 'Input',
  [SmpBlockKinds.Output]: 'Output',
};

@Component({
  imports: [SmpBlockIconComponent],
  selector: 'smp-inspector',
  templateUrl: './smp-inspector.component.html',
})
export class SmpInspectorComponent {
  readonly instance = computed(() => {
    const r = this.store.resolved();
    return r?.kind === SmpSelectionKinds.Block || r?.kind === SmpSelectionKinds.Io ? r : null;
  });

  readonly instanceColor = computed(() => {
    const def = this.instanceDef();
    return def ? SMP_CATEGORY_META[def.category].color : '#64748b';
  });

  readonly instanceDef = computed(() => {
    const i = this.instance();
    return i ? SmpBlockRegistry.findDef(i.block.defId) : null;
  });

  readonly isBlock = computed(() => this.instance()?.kind === SmpSelectionKinds.Block);

  readonly isOutput = computed(() => {
    const i = this.instance();
    return i?.kind === SmpSelectionKinds.Io && i.role !== SmpIoRoles.Input;
  });

  readonly maxPaths = SMP_MAX_PATHS;

  readonly merge = computed(() => {
    const r = this.store.resolved();
    return r?.kind === SmpSelectionKinds.Merge ? r.merge : null;
  });

  readonly path = computed(() => {
    const r = this.store.resolved();
    return r?.kind === SmpSelectionKinds.Path ? r.path : null;
  });

  readonly pathHasMerge = computed(() => {
    const p = this.path();
    return !!p && this.store.hasMerge(p.id);
  });

  readonly pathHasSplit = computed(() => {
    const p = this.path();
    return !!p && this.store.hasSplit(p.id);
  });

  readonly signalModes = [SmpSignalModes.Mono, SmpSignalModes.Stereo];

  readonly split = computed(() => {
    const r = this.store.resolved();
    return r?.kind === SmpSelectionKinds.Split ? r.split : null;
  });

  readonly splitKinds = Object.values(SmpSplitKinds);

  readonly store = inject(SmpDiagramStore);

  readonly title = computed(() => {
    const kind = this.store.resolved()?.kind;
    return kind && selectionTitles[kind] || 'Diagram';
  });

  readonly typeLabel = computed(() => blockTypeLabels[this.instanceDef()?.kind ?? SmpBlockKinds.Process] ?? 'Processing block');

  addMerge(pathId: string): void {
    this.store.apply((d) => SmpDiagramOperations.addMerge(d, pathId));
    const merge = SmpDiagramOperations.findMerge(this.store.diagram(), pathId);
    if (merge) {
      this.store.select(SmpSelectionKinds.Merge, merge.id);
    }
  }

  addSplit(pathId: string): void {
    this.store.apply((d) => SmpDiagramOperations.addSplit(d, pathId, Math.min(2, d.columns - 2)));
    const split = SmpDiagramOperations.findSplit(this.store.diagram(), pathId);
    if (split) {
      this.store.select(SmpSelectionKinds.Split, split.id);
    }
  }

  moveMerge(pathId: string, delta: number, current: number): void {
    this.store.apply((d) => SmpDiagramOperations.moveMerge(d, pathId, current + delta));
  }

  moveSplit(pathId: string, delta: number, current: number): void {
    this.store.apply((d) => SmpDiagramOperations.moveSplit(d, pathId, current + delta));
  }

  removeMerge(pathId: string): void {
    this.store.apply((d) => SmpDiagramOperations.removeMerge(d, pathId));
    this.store.clearSelection();
  }

  removePath(pathId: string): void {
    this.store.apply((d) => SmpDiagramOperations.removePath(d, pathId));
    this.store.clearSelection();
  }

  removeSplit(pathId: string): void {
    this.store.apply((d) => SmpDiagramOperations.removeSplit(d, pathId));
    this.store.clearSelection();
  }

  renamePath(pathId: string, ev: Event): void {
    this.store.apply((d) => SmpDiagramOperations.renamePath(d, pathId, SmpDom.inputValue(ev)), `path:${pathId}`);
  }

  setBypassed(ev: Event): void {
    this._patch({ bypassed: SmpDom.isChecked(ev) });
  }

  setDescription(ev: Event): void {
    this.store.apply((d) => SmpDiagramOperations.updateMeta(d, { description: SmpDom.inputValue(ev) }), 'meta:description');
  }

  setField(field: 'label' | 'model' | 'notes', ev: Event): void {
    const value = SmpDom.inputValue(ev);
    this._patch({ [field]: field === 'label' ? value : value || undefined }, field);
  }

  setName(ev: Event): void {
    this.store.apply((d) => SmpDiagramOperations.updateMeta(d, { name: SmpDom.inputValue(ev) }), 'meta:name');
  }

  setSignal(signal: SmpSignalModes): void {
    this._patch({ signal });
  }

  splitKindLabel(kind: SmpSplitKinds): string {
    const labels: Record<SmpSplitKinds, string> = {
      [SmpSplitKinds.AB]: 'A/B',
      [SmpSplitKinds.Crossover]: 'Crossover',
      [SmpSplitKinds.Dynamic]: 'Dynamic',
      [SmpSplitKinds.StereoY]: 'Stereo Y',
      [SmpSplitKinds.Y]: 'Y',
    };
    return labels[kind];
  }

  setSplitKind(pathId: string, ev: Event): void {
    const kind = this.splitKinds.find((k) => k === SmpDom.inputValue(ev));
    if (kind) {
      this.store.apply((d) => SmpDiagramOperations.setSplitKind(d, pathId, kind));
    }
  }

  setTags(ev: Event): void {
    const tags = SmpDom.inputValue(ev)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    this.store.apply((d) => SmpDiagramOperations.updateMeta(d, { tags }), 'meta:tags');
  }

  signalLabel(m: SmpSignalModes): string {
    return m === SmpSignalModes.Mono ? 'Mono' : 'Stereo';
  }

  private _patch(patch: Parameters<typeof SmpDiagramOperations.updateBlock>[2], coalesceKey?: string): void {
    const i = this.instance();
    if (i) {
      this.store.apply((d) => SmpDiagramOperations.updateBlock(d, i.block.id, patch), coalesceKey ? `blk:${i.block.id}:${coalesceKey}` : undefined);
    }
  }
}
