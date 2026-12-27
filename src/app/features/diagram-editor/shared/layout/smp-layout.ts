import { SmpDiagramView } from './smp-diagram-view.interface';
import { SmpHorizontalView } from './smp-horizontal-view.class';
import { SmpVerticalView } from './smp-vertical-view.class';
import { SmpViewModes } from './smp-view-modes.enum';

export * from './smp-diagram-layout.model';
export * from './smp-diagram-view.interface';
export * from './smp-diagram-view-base.class';
export * from './smp-geometry.const';
export * from './smp-horizontal-geometry.const';
export * from './smp-horizontal-view.class';
export * from './smp-insert-marker.model';
export * from './smp-insert-point.model';
export * from './smp-path-layout.model';
export * from './smp-point.model';
export * from './smp-vertical-geometry.const';
export * from './smp-vertical-view.class';
export * from './smp-view-modes.enum';

export class SmpLayoutOperations {
  // ───────────────────────────────
  // 🟩 PUBLIC STATIC FIELDS
  // ───────────────────────────────

  static readonly VIEWS: Readonly<Record<SmpViewModes, SmpDiagramView>> = {
    [SmpViewModes.Horizontal]: new SmpHorizontalView(),
    [SmpViewModes.Vertical]: new SmpVerticalView(),
  };

  // ───────────────────────────────
  // 🟩 PUBLIC STATIC METHODS
  // ───────────────────────────────

  static view(mode: SmpViewModes): SmpDiagramView {
    return this.VIEWS[mode];
  }
}
