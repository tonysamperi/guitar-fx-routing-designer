import { computed, Injectable, signal } from '@angular/core';
import { SmpSignalConnections } from '../shared/diagram/smp-connections';
import { SmpDiagramOperations } from '../shared/diagram/smp-diagram';
import { SmpDiagramValidation } from '../shared/diagram/smp-validation';
import { SmpDiagram, SmpLanes, SmpSelection, SmpSelectionKinds, SmpSignalModes, SmpSlotRef, SmpSplitKinds } from '../shared/diagram/smp-types';
import { SmpViewModes } from '../shared/layout/smp-view-modes.enum';
import { SmpDiagramPresets } from '../shared/presets/smp-presets';
import { SMP_KNOWN_DEF_IDS, SmpBlockRegistry } from '../shared/registry/smp-registry';
import { SmpPaletteTargetKinds } from '../shared/state/smp-palette-target-kinds.enum';
import { SmpPaletteTarget } from '../shared/state/smp-palette-target.model';
import { SmpContextMenuState } from '../shared/state/smp-context-menu-state.model';
import { SmpResolved } from '../shared/state/smp-resolved.model';
export * from '../shared/state/smp-palette-target-kinds.enum';
export * from '../shared/state/smp-palette-target.model';
export * from '../shared/state/smp-menu-item.model';
export * from '../shared/state/smp-context-menu-state.model';
export * from '../shared/state/smp-resolved-split.model';
export * from '../shared/state/smp-resolved-merge.model';
export * from '../shared/state/smp-resolved-path.model';
export * from '../shared/state/smp-resolved.model';

interface History {
  future: SmpDiagram[];
  past: SmpDiagram[];
  present: SmpDiagram;
}

export interface SmpSplitRemovalRequest {
  branchLabels: readonly string[];
  merges: boolean;
  pathId: string;
}

const splitKindByDef: Record<string, SmpSplitKinds> = {
  'fx:split-ab': SmpSplitKinds.AB,
  'fx:split-crossover': SmpSplitKinds.Crossover,
  'fx:split-dynamic': SmpSplitKinds.Dynamic,
  'fx:split-stereo-y': SmpSplitKinds.StereoY,
  'fx:split-y': SmpSplitKinds.Y,
};

const historyLimit = 100;

const coalesceMs = 1200;

/** Single source of truth for the edited diagram: signals, undo/redo, selection, palette target. */
@Injectable({ providedIn: 'root' })
export class SmpDiagramStore {
  // ───────────────────────────────
  // PUBLIC FIELDS
  // ───────────────────────────────

  readonly canRedo = computed(() => this._history().future.length > 0);

  readonly canUndo = computed(() => this._history().past.length > 0);

  readonly connections = computed(() => SmpSignalConnections.computeConnections(this.diagram()));

  readonly diagram = computed(() => this._history().present);

  readonly inspectorOpen = computed(() => !this._inspectorSuppressed() && (this.resolved() !== null || this.metaOpen()));

  readonly issues = computed(() => SmpDiagramValidation.checkDiagram(this.diagram(), { knownDefIds: SMP_KNOWN_DEF_IDS }));

  readonly menu = signal<SmpContextMenuState | null>(null);

  /** Diagram-level settings (name, tags, columns...) shown in the inspector when nothing is selected. */
  readonly metaOpen = signal(!1);

  readonly palette = signal<SmpPaletteTarget | null>(null);

  readonly resolved = computed<SmpResolved | null>(() => {
    const sel = this.selection();
    const d = this.diagram();
    if (!sel) {
      return null;
    }
    switch (sel.kind) {
      case SmpSelectionKinds.Block:
      case SmpSelectionKinds.Io:
        return SmpDiagramOperations.locate(d, sel.id);
      case SmpSelectionKinds.Path: {
        const path = SmpDiagramOperations.findPath(d, sel.id);
        return path ? { kind: SmpSelectionKinds.Path, path } : null;
      }
      case SmpSelectionKinds.Split: {
        const split = d.paths.flatMap((path) => [SmpDiagramOperations.findSplit(d, path.id)]).find((item) => item?.id === sel.id);
        return split ? { kind: SmpSelectionKinds.Split, split } : null;
      }
      case SmpSelectionKinds.Merge: {
        const merge = d.paths.flatMap((path) => [SmpDiagramOperations.findMerge(d, path.id)]).find((item) => item?.id === sel.id);
        return merge ? { kind: SmpSelectionKinds.Merge, merge } : null;
      }
    }
  });

  readonly selection = signal<SmpSelection | null>(null);

  readonly splitRemoval = signal<SmpSplitRemovalRequest | null>(null);

  readonly viewMode = signal<SmpViewModes>(SmpViewModes.Horizontal);

  // ───────────────────────────────
  // PRIVATE FIELDS
  // ───────────────────────────────

  private readonly _history = signal<History>({ future: [], past: [], present: SmpDiagramPresets.createBlankDiagram() });

  private readonly _inspectorSuppressed = signal(!1);

  private _lastAt = 0;

  private _lastKey: string | undefined;

  // ───────────────────────────────
  // PUBLIC INSTANCE METHODS
  // ───────────────────────────────

  addDefaultPath(): void {
    this.apply((d) => SmpDiagramOperations.addPath(d, SmpDiagramPresets.createDefaultPath(`Path ${d.paths.length + 1}`, d.columns)));
    const last = this.diagram().paths.at(-1);
    if (last) {
      this.select(SmpSelectionKinds.Path, last.id);
    }
  }

  addMergeTo(pathId: string, column?: number): void {
    this.apply((d) => SmpDiagramOperations.addMerge(d, pathId, column));
    const merge = SmpDiagramOperations.findMerge(this.diagram(), pathId);
    if (merge) {
      this.select(SmpSelectionKinds.Merge, merge.id);
    }
  }

  addSplitTo(pathId: string, column?: number): void {
    this.apply((d) => SmpDiagramOperations.addSplit(d, pathId, column ?? Math.min(2, d.columns - 2)));
    const split = SmpDiagramOperations.findSplit(this.diagram(), pathId);
    if (split) {
      this.select(SmpSelectionKinds.Split, split.id);
    }
  }

  /** Applies a pure transformation. Same-key edits within a short window share one undo step. */
  apply(fn: (d: SmpDiagram) => SmpDiagram, coalesceKey?: string): void {
    const h = this._history();
    const next = fn(h.present);
    if (next === h.present) {
      return;
    }
    const now = Date.now();
    const coalesce = coalesceKey !== undefined && coalesceKey === this._lastKey && now - this._lastAt < coalesceMs;
    this._lastKey = coalesceKey;
    this._lastAt = now;
    this._history.set({
      future: [],
      past: coalesce ? h.past : [...h.past, h.present].slice(-historyLimit),
      present: { ...next, updatedAt: new Date().toISOString() },
    });
  }

  /** Whether a slot is occupied (used by the canvas to pick between palette and selection). */
  blockAt(slot: SmpSlotRef) {
    return SmpDiagramOperations.getBlockAt(this.diagram(), slot);
  }

  /** Opens the palette for the selected block / I/O node (replace type). */
  changeSelectedType(): void {
    const r = this.resolved();
    if (r?.kind === SmpSelectionKinds.Block) {
      this.openPalette({ kind: SmpPaletteTargetKinds.Slot, slot: r.slot });
    } else if (r?.kind === SmpSelectionKinds.Io) {
      this.openPalette({ blockId: r.block.id, blockKind: SmpBlockRegistry.findDef(r.block.defId).kind, kind: SmpPaletteTargetKinds.Io });
    }
  }

  clearSelection(): void {
    this._inspectorSuppressed.set(!1);
    this.selection.set(null);
  }

  clonePathById(pathId: string): void {
    const result = SmpDiagramOperations.clonePath(this.diagram(), pathId);
    if (result) {
      this.apply(() => result.diagram);
      this.select(SmpSelectionKinds.Path, result.id);
    }
  }

  closeInspector(): void {
    this._inspectorSuppressed.set(!1);
    this.selection.set(null);
    this.metaOpen.set(!1);
  }

  closePalette(): void {
    this.palette.set(null);
  }

  duplicateSelected(): void {
    const sel = this.selection();
    if (sel?.kind !== SmpSelectionKinds.Block) {
      return;
    }
    const result = SmpDiagramOperations.duplicateBlock(this.diagram(), sel.id);
    if (result) {
      this.apply(() => result.diagram);
      this.selectWithoutInspector(SmpSelectionKinds.Block, result.id);
    }
  }

  hasMerge(pathId: string): boolean {
    return !!SmpDiagramOperations.findMerge(this.diagram(), pathId);
  }

  hasSplit(pathId: string): boolean {
    return !!SmpDiagramOperations.findSplit(this.diagram(), pathId);
  }

  /** Palette entries that cannot apply to the current target (e.g. a second split on the same path). */
  isDefDisabled(defId: string): boolean {
    if (!SmpBlockRegistry.isRoutingDef(SmpBlockRegistry.findDef(defId))) {
      return !1;
    }
    const spot = this._routeSpot();
    if (!spot) {
      return !0;
    }
    const d = this.diagram();
    const split = SmpDiagramOperations.findSplit(d, spot.pathId);
    if (defId === 'fx:merge') {
      return !split || !!SmpDiagramOperations.findMerge(d, spot.pathId) || spot.column <= split.column || spot.column > d.columns;
    }
    return !!split || spot.column > d.columns;
  }

  /** Replaces the whole document and clears history/selection. */
  load(diagram: SmpDiagram): void {
    this._history.set({ future: [], past: [], present: diagram });
    this._lastKey = undefined;
    this.selection.set(null);
    this.metaOpen.set(!1);
    this.palette.set(null);
  }

  nudgeSelected(dColumn: number, dRow: number): void {
    const sel = this.selection();
    if (sel?.kind === SmpSelectionKinds.Block) {
      this.apply((d) => SmpDiagramOperations.nudgeBlock(d, sel.id, dColumn, dRow));
    }
  }

  openMeta(): void {
    this._inspectorSuppressed.set(!1);
    this.selection.set(null);
    this.metaOpen.set(!0);
  }

  openPalette(target: SmpPaletteTarget): void {
    this.palette.set(target);
  }

  /** Applies the chosen definition to the current palette target. */
  pick(defId: string): void {
    const target = this.palette();
    if (!target) {
      return;
    }
    const def = SmpBlockRegistry.findDef(defId);
    if (SmpBlockRegistry.isRoutingDef(def)) {
      this._pickRouting(defId);
      return;
    }
    if (target.kind === SmpPaletteTargetKinds.Insert) {
      if (!SmpBlockRegistry.isClearDef(def)) {
        const block = SmpBlockRegistry.createBlock(defId);
        this.apply((d) => SmpDiagramOperations.insertBlockAt(d, target.at, block));
        this.select(SmpSelectionKinds.Block, block.id);
      }
    } else if (target.kind === SmpPaletteTargetKinds.Slot) {
      if (SmpBlockRegistry.isClearDef(def)) {
        this.apply((d) => SmpDiagramOperations.clearSlot(d, target.slot));
        this.clearSelection();
      } else {
        const block = SmpBlockRegistry.createBlock(defId);
        this.apply((d) => SmpDiagramOperations.setSlot(d, target.slot, block));
        this.select(SmpSelectionKinds.Block, block.id);
      }
    } else {
      const block = SmpBlockRegistry.createBlock(defId, { id: target.blockId });
      this.apply((d) => SmpDiagramOperations.replaceInstance(d, target.blockId, block));
      this.select(SmpSelectionKinds.Io, target.blockId);
    }
    this.closePalette();
  }

  redo(): void {
    const h = this._history();
    const [next, ...rest] = h.future;
    if (next) {
      this._lastKey = undefined;
      this._history.set({ future: rest, past: [...h.past, h.present], present: next });
    }
  }

  removeMergeFrom(pathId: string): void {
    this.apply((d) => SmpDiagramOperations.removeMerge(d, pathId));
    this.clearSelection();
  }

  removePathById(pathId: string): void {
    this.apply((d) => SmpDiagramOperations.removePath(d, pathId));
    this.clearSelection();
  }

  /** Delete key: removes the selected block, path, split or merge. */
  removeSelected(): void {
    const r = this.resolved();
    switch (r?.kind) {
      case SmpSelectionKinds.Block:
        this.apply((d) => SmpDiagramOperations.removeBlock(d, r.block.id));
        break;
      case SmpSelectionKinds.Path:
        this.removePathById(r.path.id);
        return;
      case SmpSelectionKinds.Split:
        this.requestSplitRemoval(r.split.pathId);
        break;
      case SmpSelectionKinds.Merge:
        this.apply((d) => SmpDiagramOperations.removeMerge(d, r.merge.pathId));
        break;
      default:
        return;
    }
    this.clearSelection();
  }

  removeSplitFrom(pathId: string): void {
    this.requestSplitRemoval(pathId);
  }

  cancelSplitRemoval(): void {
    this.splitRemoval.set(null);
  }

  confirmSplitRemoval(branchIndex: number): void {
    const request = this.splitRemoval();
    if (!request) {
      return;
    }
    this.apply((d) => SmpDiagramOperations.removeSplit(d, request.pathId, branchIndex));
    this.splitRemoval.set(null);
    this.clearSelection();
  }

  requestSplitRemoval(pathId: string): void {
    const d = this.diagram();
    const split = SmpDiagramOperations.findSplit(d, pathId);
    const path = SmpDiagramOperations.findPath(d, pathId);
    if (!split || !path) {
      return;
    }
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    const end = merge?.column ?? d.columns;
    const hasBlocks = [SmpLanes.A, SmpLanes.B].map((lane) => path.lanes[lane].slice(split.column, end).some(Boolean));
    if (!hasBlocks.some(Boolean)) {
      this.apply((current) => SmpDiagramOperations.removeSplit(current, pathId, 0));
      this.clearSelection();
      return;
    }
    if (hasBlocks.filter(Boolean).length <= 1) {
      this.apply((current) => SmpDiagramOperations.removeSplit(current, pathId, hasBlocks.findIndex(Boolean)));
      this.clearSelection();
      return;
    }
    this.splitRemoval.set({ branchLabels: ['Branch A', 'Branch B'], merges: !!merge, pathId });
  }

  select(kind: SmpSelectionKinds, id: string): void {
    this._inspectorSuppressed.set(!1);
    this.metaOpen.set(!1);
    this.selection.set({ id, kind });
  }

  /** Selects the right-clicked target for context-menu actions without opening the inspector. */
  selectWithoutInspector(kind: SmpSelectionKinds, id: string): void {
    this.suppressInspector();
    this.metaOpen.set(!1);
    this.selection.set({ id, kind });
  }

  suppressInspector(): void {
    this._inspectorSuppressed.set(!0);
  }

  toggleBypass(blockId: string): void {
    const loc = SmpDiagramOperations.locate(this.diagram(), blockId);
    if (loc) {
      this.apply((d) => SmpDiagramOperations.updateBlock(d, blockId, { bypassed: !loc.block.bypassed }));
    }
  }

  toggleStereo(blockId: string): void {
    const loc = SmpDiagramOperations.locate(this.diagram(), blockId);
    if (loc) {
      this.apply((d) => SmpDiagramOperations.updateBlock(d, blockId, { signal: loc.block.signal === SmpSignalModes.Stereo ? SmpSignalModes.Mono : SmpSignalModes.Stereo }));
    }
  }

  toggleViewMode(): void {
    this.viewMode.set(this.viewMode() === SmpViewModes.Horizontal ? SmpViewModes.Vertical : SmpViewModes.Horizontal);
  }

  undo(): void {
    const h = this._history();
    const prev = h.past[h.past.length - 1];
    if (prev) {
      this._lastKey = undefined;
      this._history.set({ future: [h.present, ...h.future], past: h.past.slice(0, -1), present: prev });
    }
  }

  // ───────────────────────────────
  // PRIVATE INSTANCE METHODS
  // ───────────────────────────────

  private _pickRouting(defId: string): void {
    const spot = this._routeSpot();
    if (!spot || this.isDefDisabled(defId)) {
      return;
    }
    if (defId === 'fx:merge') {
      this.addMergeTo(spot.pathId, spot.column);
    } else {
      const kind = splitKindByDef[defId] ?? SmpSplitKinds.Y;
      this.apply((d) => SmpDiagramOperations.addSplit(d, spot.pathId, spot.column, kind));
      const split = SmpDiagramOperations.findSplit(this.diagram(), spot.pathId);
      if (split) {
        this.select(SmpSelectionKinds.Split, split.id);
      }
    }
    this.closePalette();
  }

  private _routeSpot(): { column: number; pathId: string } | null {
    const t = this.palette();
    if (t?.kind === SmpPaletteTargetKinds.Slot) {
      return { column: t.slot.column, pathId: t.slot.pathId };
    }
    if (t?.kind === SmpPaletteTargetKinds.Insert) {
      return { column: t.at.index, pathId: t.at.pathId };
    }
    return null;
  }
}
