import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { SmpButtonComponent } from '../../../../components/smp-button/smp-button.component';
import { SmpButtonVariants } from '../../../../components/smp-button/smp-button-variants.enum';
import { SmpResponsiveDialogComponent } from '../../../../components/responsive-dialog/smp-responsive-dialog.component';
import { SMP_MAX_PATHS, SmpDiagramOperations } from '../../shared/diagram/smp-diagram';
import { SmpBlockInstance, SmpLanes, SmpSelectionKinds, SmpSignalModes, SmpSlotRef, SmpSplitKinds } from '../../shared/diagram/smp-types';
import { SMP_SIGNAL_COLORS } from '../../shared/registry/smp-categories';
import { SmpBlockRegistry } from '../../shared/registry/smp-registry';
import { SmpDom } from '../../shared/dom/smp-dom';
import { SmpBranchView } from '../../shared/diagram/smp-branch-view.class';
import { SmpDiagramStore, SmpMenuItem, SmpPaletteTargetKinds } from '../../services/smp-diagram-store.service';
import { SmpBlockCardComponent } from '../block-card/smp-block-card.component';
import { SMP_GEOMETRY, SmpInsertMarker, SmpLayoutOperations, SmpPoint } from '../../shared/layout/smp-layout';
import { SMP_APP_VERSION } from '../../../../shared/app/smp-app-version.const';

interface BlockNode {
  block: SmpBlockInstance;
  slot: SmpSlotRef;
  x: number;
  y: number;
}

interface IoNode {
  block: SmpBlockInstance;
  x: number;
  y: number;
}

interface Drag {
  block: SmpBlockInstance;
  target: SmpSlotRef | null;
  x: number;
  y: number;
}

interface PendingJunction {
  dragging: boolean;
  id: string;
  kind: SmpSelectionKinds;
  pathId: string;
  startX: number;
  startY: number;
}

interface Pending {
  block: SmpBlockInstance;
  startX: number;
  startY: number;
}

const minZoom = 0.25;
const maxZoom = 3;
const dragThreshold = 5;
const doubleClickMs = 350;

const splitGlyph: Record<SmpSplitKinds, string> = {
  [SmpSplitKinds.AB]: 'A/B',
  [SmpSplitKinds.Crossover]: 'XOV',
  [SmpSplitKinds.Dynamic]: 'DYN',
  [SmpSplitKinds.StereoY]: 'SY',
  [SmpSplitKinds.Y]: 'Y',
};

/** SVG renderer of the diagram: grid of lanes, wires, nodes, drag & drop. All geometry comes from `computeLayout`. */
@Component({
  host: { class: 'canvas-host' },
  imports: [SmpBlockCardComponent, SmpButtonComponent, SmpResponsiveDialogComponent],
  selector: 'smp-canvas-view',
  styleUrl: './smp-canvas-view.component.scss',
  templateUrl: './smp-canvas-view.component.html',
})
export class SmpCanvasViewComponent {
  readonly blocks = computed<BlockNode[]>(() => {
    const d = this.store.diagram();
    const layout = this.layout();
    return d.paths.flatMap((p) =>
      [SmpLanes.A, SmpLanes.B].flatMap((lane) =>
        p.lanes[lane].flatMap((block, column) => {
          if (!block) {
            return [];
          }
          const slot: SmpSlotRef = { column, lane, pathId: p.id };
          return [{ block, slot, ...layout.slotPos(slot) }];
        }),
      ),
    );
  });

  readonly drag = signal<Drag | null>(null);

  readonly emptySlots = computed(() => {
    const d = this.store.diagram();
    const layout = this.layout();
    return SmpBranchView.fromDiagram(d).flatMap((branch) => {
      const column = branch.placeholderColumn;
      if (column === null || !branch.pathId || branch.lane === undefined || !SmpDiagramOperations.isSlotActive(d, { column, lane: branch.lane, pathId: branch.pathId })) {
        return [];
      }
      const slot: SmpSlotRef = { column, lane: branch.lane, pathId: branch.pathId };
      return [{ key: `${branch.pathId}${branch.lane}${branch.start}${branch.end}`, slot, ...layout.slotPos(slot) }];
    });
  });

  readonly geometry = SMP_GEOMETRY;

  readonly helpOpen = signal(!1);

  readonly inserts = computed(() => (this.drag() ? [] : this.view().computeInsertMarkers(this.store.diagram(), this.layout())));

  readonly ios = computed<IoNode[]>(() => {
    const d = this.store.diagram();
    const layout = this.layout();
    return d.paths.flatMap((p) => {
      const nodes = [p.input, p.outputA];
      if (layout.paths.find((l) => l.pathId === p.id)?.hasSplit && !layout.paths.find((l) => l.pathId === p.id)?.hasMerge) {
        nodes.push(p.outputB);
      }
      return nodes.flatMap((block) => {
        const pos = layout.nodes.get(block.id);
        return pos ? [{ block, ...pos }] : [];
      });
    });
  });

  readonly junctions = computed(() => {
    const d = this.store.diagram();
    const layout = this.layout();
    const at = (id: string): SmpPoint => layout.nodes.get(id) ?? { x: 0, y: 0 };
    return [
      ...d.paths.flatMap((path) => {
        const split = SmpDiagramOperations.findSplit(d, path.id);
        return split ? [{ ...at(split.id), glyph: splitGlyph[split.kind], id: split.id, kind: SmpSelectionKinds.Split, pathId: split.pathId }] : [];
      }),
      ...d.paths.flatMap((path) => {
        const merge = SmpDiagramOperations.findMerge(d, path.id);
        return merge ? [{ ...at(merge.id), glyph: 'MIX', id: merge.id, kind: SmpSelectionKinds.Merge, pathId: merge.pathId }] : [];
      }),
    ];
  });

  readonly layout = computed(() => this.view().computeLayout(this.store.diagram()));

  readonly monoColor = SMP_SIGNAL_COLORS[SmpSignalModes.Mono];

  readonly panning = signal(!1);

  readonly percent = computed(() => Math.round(this.scale() * 100));

  readonly scale = computed(() => {
    const z = this.zoom();
    return z !== null ? z : this.view().fitScale(this.layout(), this.viewportW(), this.viewportH());
  });

  readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroll');

  readonly stereoColor = SMP_SIGNAL_COLORS[SmpSignalModes.Stereo];

  readonly store = inject(SmpDiagramStore);

  readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');

  readonly variants = SmpButtonVariants;

  readonly version = SMP_APP_VERSION;

  readonly view = computed(() => SmpLayoutOperations.view(this.store.viewMode()));

  readonly viewBox = computed(() => `0 0 ${this.layout().width} ${this.layout().height}`);

  readonly viewportH = signal(0);

  readonly viewportW = signal(0);

  readonly wires = computed(() => {
    const layout = this.layout();
    return this.store.connections().flatMap((c) => {
      const d = this.view().connectionPath(c, layout);
      return d ? [{ d, key: `${c.fromId}>${c.toId}`, stereo: c.signal === SmpSignalModes.Stereo }] : [];
    });
  });

  /** null = fit to width (never upscaled beyond 100%). */
  readonly zoom = signal<number | null>(null);

  private readonly _injector = inject(Injector);

  private _lastDown: { at: number; id: string } | null = null;

  private _pan: { active: boolean; pointerId: number; scrollLeft: number; scrollTop: number; startX: number; startY: number } | null = null;

  private _pending: Pending | null = null;

  private _pendingJunction: PendingJunction | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.scroller().nativeElement;
      const ro = new ResizeObserver(() => {
        this.viewportH.set(el.clientHeight);
        this.viewportW.set(el.clientWidth);
      });
      ro.observe(el);
      this.viewportH.set(el.clientHeight);
      this.viewportW.set(el.clientWidth);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  cancel(): void {
    this._pending = null;
    this._pendingJunction = null;
    this.drag.set(null);
  }

  closeHelp(): void {
    this.helpOpen.set(!1);
  }

  fit(): void {
    this.zoom.set(null);
  }

  /** Left click on a (+): add a block right there. */
  insertAt(m: SmpInsertMarker): void {
    this.store.clearSelection();
    this.store.openPalette({
      at: { index: m.index, lane: m.lane, pathId: m.pathId, shiftMerge: m.shiftMerge, shiftSplit: m.shiftSplit },
      kind: SmpPaletteTargetKinds.Insert,
    });
  }

  /** Right click on a (+): "Add" (block) and "Split" (or "Merge" inside an open split). */
  insertMenu(ev: MouseEvent, m: SmpInsertMarker): void {
    const d = this.store.diagram();
    const split = SmpDiagramOperations.findSplit(d, m.pathId);
    const merge = SmpDiagramOperations.findMerge(d, m.pathId);
    const addBlock: SmpMenuItem = { label: 'Add', run: () => this.insertAt(m) };
    let branch: SmpMenuItem;
    if (!split) {
      branch = { disabled: m.index > d.columns, label: 'Split', run: () => this.store.addSplitTo(m.pathId, m.index) };
    } else if (!merge) {
      branch = { disabled: m.index <= split.column, label: 'Merge', run: () => this.store.addMergeTo(m.pathId, m.index) };
    } else {
      branch = { disabled: !0, label: 'Split', run: () => undefined };
    }
    this._menu(ev, [addBlock, branch]);
  }

  isSelected(id: string): boolean {
    return this.store.selection()?.id === id;
  }

  menuBackground(ev: MouseEvent): void {
    this._menu(ev, [
      { disabled: this.store.diagram().paths.length >= SMP_MAX_PATHS, label: 'Add path', run: () => this.store.addDefaultPath() },
      { disabled: !this.store.canUndo(), label: 'Undo', run: () => this.store.undo(), separatorBefore: !0 },
      { disabled: !this.store.canRedo(), label: 'Redo', run: () => this.store.redo() },
    ]);
  }

  menuBlock(ev: MouseEvent, node: BlockNode): void {
    const id = node.block.id;
    this.store.selectWithoutInspector(SmpSelectionKinds.Block, id);
    this._menu(ev, [
      { label: 'Change type…', run: () => this.store.changeSelectedType() },
      { label: node.block.bypassed ? 'Enable' : 'Bypass', run: () => this.store.toggleBypass(id) },
      {
        label: node.block.signal === SmpSignalModes.Stereo ? 'Set Mono' : 'Set Stereo',
        run: () => this.store.toggleStereo(id),
      },
      { label: 'Duplicate', run: () => this.store.duplicateSelected(), separatorBefore: !0 },
      { danger: !0, label: 'Remove', run: () => this.store.removeSelected() },
    ]);
  }

  menuIo(ev: MouseEvent, node: IoNode): void {
    this.store.selectWithoutInspector(SmpSelectionKinds.Io, node.block.id);
    const loc = SmpDiagramOperations.locate(this.store.diagram(), node.block.id);
    const items: SmpMenuItem[] = [{ label: 'Change type…', run: () => this.store.changeSelectedType() }];
    if (loc?.kind === SmpSelectionKinds.Io) {
      items.push(...this._pathItems(loc.pathId, !0));
    }
    this._menu(ev, items);
  }

  menuJunction(ev: MouseEvent, kind: SmpSelectionKinds, id: string, pathId: string): void {
    this.store.selectWithoutInspector(kind, id);
    const isSplit = kind === SmpSelectionKinds.Split;
    this._menu(ev, [
      isSplit
        ? { label: 'Remove split', danger: !0, run: () => this.store.removeSplitFrom(pathId) }
        : { label: 'Remove merge', danger: !0, run: () => this.store.removeMergeFrom(pathId) },
    ]);
  }

  menuPath(ev: MouseEvent, pathId: string): void {
    this.store.selectWithoutInspector(SmpSelectionKinds.Path, pathId);
    this._menu(ev, this._pathItems(pathId, !1));
  }

  menuSlot(ev: MouseEvent, slot: SmpSlotRef): void {
    this.store.clearSelection();
    this._menu(ev, [
      { label: 'Add block…', run: () => this.openSlot(slot) },
      {
        disabled: this.store.diagram() === SmpDiagramOperations.removeColumn(this.store.diagram(), slot.pathId, slot.column),
        label: 'Remove empty column',
        run: () => this.store.apply((d) => SmpDiagramOperations.removeColumn(d, slot.pathId, slot.column)),
      },
      ...this._pathItems(slot.pathId, !0),
    ]);
  }

  onBlockDown(ev: PointerEvent, node: BlockNode): void {
    if (ev.button !== 0) {
      return;
    }
    // Selection (and the inspector) happens on release, so a drag never opens the panel under the pointer.
    this._pending = { block: node.block, startX: ev.clientX, startY: ev.clientY };
    try {
      this.svgElement().setPointerCapture(ev.pointerId);
    } catch {
      // Synthetic/programmatic pointer events may not support capture.
    }
  }

  onIoDoubleClick(node: IoNode): void {
    this.store.select(SmpSelectionKinds.Io, node.block.id);
    this.store.openPalette({ blockId: node.block.id, blockKind: SmpBlockRegistry.findDef(node.block.defId).kind, kind: SmpPaletteTargetKinds.Io });
  }

  onJunctionDown(ev: PointerEvent, j: { id: string; kind: SmpSelectionKinds; pathId: string }): void {
    if (ev.button !== 0) {
      return;
    }
    this._pendingJunction = { dragging: !1, id: j.id, kind: j.kind, pathId: j.pathId, startX: ev.clientX, startY: ev.clientY };
    try {
      this.svgElement().setPointerCapture(ev.pointerId);
    } catch {
      // Synthetic/programmatic pointer events may not support capture.
    }
  }

  onMove(ev: PointerEvent): void {
    const junction = this._pendingJunction;
    if (junction) {
      this._dragJunction(ev, junction);
      return;
    }
    const pending = this._pending;
    if (!pending) {
      return;
    }
    if (!this.drag() && Math.hypot(ev.clientX - pending.startX, ev.clientY - pending.startY) < dragThreshold) {
      return;
    }
    if (!this.drag()) {
      this.store.closeInspector();
    }
    const p = this._local(ev);
    this.drag.set({ block: pending.block, target: this.layout().hitSlot(p.x, p.y), x: p.x, y: p.y });
  }

  onScrollerMove(ev: PointerEvent): void {
    const pan = this._pan;
    if (!pan || ev.pointerId !== pan.pointerId) {
      return;
    }
    const dx = ev.clientX - pan.startX;
    const dy = ev.clientY - pan.startY;
    if (!pan.active && Math.hypot(dx, dy) < dragThreshold) {
      return;
    }
    if (!pan.active) {
      pan.active = !0;
      this.panning.set(!0);
      this.store.menu.set(null);
      this.store.clearSelection();
    }
    const el = this.scroller().nativeElement;
    el.scrollLeft = pan.scrollLeft - dx;
    el.scrollTop = pan.scrollTop - dy;
    ev.preventDefault();
  }

  onScrollerPointerDown(ev: PointerEvent): void {
    if (ev.button === 2) {
      return;
    }
    const middle = ev.button === 1;
    const target = ev.target;
    const onBackground = middle || target === ev.currentTarget || (target instanceof Element && !!target.closest('[data-bg]'));
    if (!onBackground) {
      return;
    }
    if (middle) {
      ev.preventDefault();
      this.store.menu.set(null);
    }
    const el = this.scroller().nativeElement;
    this._pan = {
      active: middle,
      pointerId: ev.pointerId,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
      startX: ev.clientX,
      startY: ev.clientY,
    };
    this.panning.set(middle);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }

  onScrollerUp(ev: PointerEvent): void {
    const pan = this._pan;
    if (!pan || ev.pointerId !== pan.pointerId) {
      return;
    }
    const wasActive = pan.active;
    this._pan = null;
    this.panning.set(!1);
    if (!wasActive && ev.button === 0) {
      this.store.clearSelection();
    }
  }

  onUp(): void {
    const junction = this._pendingJunction;
    if (junction) {
      this._pendingJunction = null;
      if (!junction.dragging) {
        this.store.select(junction.kind, junction.id);
      }
      return;
    }
    const pending = this._pending;
    const drag = this.drag();
    this._pending = null;
    this.drag.set(null);
    if (!pending) {
      return;
    }
    if (drag) {
      const target = drag.target;
      if (target) {
        this.store.apply((d) => SmpDiagramOperations.moveBlock(d, pending.block.id, target));
      }
      return;
    }
    this.store.select(SmpSelectionKinds.Block, pending.block.id);
    // Not a drag: detect double click manually (pointer capture redirects native click/dblclick to the svg).
    const now = Date.now();
    if (this._lastDown?.id === pending.block.id && now - this._lastDown.at < doubleClickMs) {
      this._lastDown = null;
      this.store.changeSelectedType();
    } else {
      this._lastDown = { at: now, id: pending.block.id };
    }
  }

  onWheel(ev: WheelEvent): void {
    if (!ev.ctrlKey && !ev.metaKey) {
      return;
    }
    ev.preventDefault();
    const rect = this.scroller().nativeElement.getBoundingClientRect();
    this.setZoom(this.scale() * Math.exp(-ev.deltaY * 0.01), { x: ev.clientX - rect.left, y: ev.clientY - rect.top });
  }

  openHelp(): void {
    this.helpOpen.set(!0);
  }

  openSlot(slot: SmpSlotRef): void {
    this.store.clearSelection();
    this.store.openPalette({ kind: SmpPaletteTargetKinds.Slot, slot });
  }

  selectIo(node: IoNode): void {
    this.store.select(SmpSelectionKinds.Io, node.block.id);
  }

  selectPath(pathId: string): void {
    this.store.select(SmpSelectionKinds.Path, pathId);
  }

  setPercent(ev: Event): void {
    const n = Number(SmpDom.inputValue(ev));
    if (Number.isFinite(n) && n > 0) {
      this.setZoom(n / 100);
    }
  }

  /** Zooms keeping the content point under `anchor` (viewport coordinates, default centre) in place. */
  setZoom(next: number, anchor?: SmpPoint): void {
    const el = this.scroller().nativeElement;
    const old = this.scale();
    const target = SmpDiagramOperations.clamp(next, minZoom, maxZoom);
    const ax = anchor?.x ?? el.clientWidth / 2;
    const ay = anchor?.y ?? el.clientHeight / 2;
    const cx = (el.scrollLeft + ax) / old;
    const cy = (el.scrollTop + ay) / old;
    this.zoom.set(target);
    afterNextRender(
      () => {
        el.scrollLeft = cx * target - ax;
        el.scrollTop = cy * target - ay;
      },
      { injector: this._injector },
    );
  }

  svgElement(): SVGSVGElement {
    return this.svg().nativeElement;
  }

  zoomBy(factor: number): void {
    this.setZoom(this.scale() * factor);
  }

  /** Moves a split/merge node live (one undo step); it snaps to column boundaries and stops at lane-B blocks. */
  private _dragJunction(ev: PointerEvent, j: PendingJunction): void {
    if (!j.dragging && Math.hypot(ev.clientX - j.startX, ev.clientY - j.startY) < dragThreshold) {
      return;
    }
    if (!j.dragging) {
      j.dragging = !0;
      this.store.closeInspector();
    }
    const d = this.store.diagram();
    const layout = this.layout();
    const column = this.view().boundaryFromPoint(d, layout, j.pathId, this._local(ev));
    const isSplit = j.kind === SmpSelectionKinds.Split;
    this.store.apply(
      (d) => (isSplit ? SmpDiagramOperations.moveSplit(d, j.pathId, column) : SmpDiagramOperations.moveMerge(d, j.pathId, column)),
      `junction:${j.id}`,
    );
  }

  private _local(ev: PointerEvent): SmpPoint {
    const rect = this.svgElement().getBoundingClientRect();
    const scale = rect.width ? this.layout().width / rect.width : 1;
    return { x: (ev.clientX - rect.left) * scale, y: (ev.clientY - rect.top) * scale };
  }

  private _menu(ev: MouseEvent, items: SmpMenuItem[]): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.store.suppressInspector();
    this.store.menu.set({ items, x: ev.clientX, y: ev.clientY });
  }

  private _pathItems(pathId: string, separator: boolean): SmpMenuItem[] {
    const hasSplit = this.store.hasSplit(pathId);
    const hasMerge = this.store.hasMerge(pathId);
    const items: SmpMenuItem[] = [];
    if (!hasSplit) {
      items.push({ label: 'Add split (lane B)', run: () => this.store.addSplitTo(pathId) });
    } else if (!hasMerge) {
      items.push({ label: 'Add merge', run: () => this.store.addMergeTo(pathId) });
    }
    items.push({
      disabled: this.store.diagram().paths.length >= SMP_MAX_PATHS,
      label: 'Clone path',
      run: () => this.store.clonePathById(pathId),
    });
    items.push({
      danger: !0,
      disabled: this.store.diagram().paths.length <= 1,
      label: 'Remove path',
      run: () => this.store.removePathById(pathId),
    });
    if (separator && items.length) {
      items[0] = { ...items[0], separatorBefore: !0 };
    }
    return items;
  }
}
