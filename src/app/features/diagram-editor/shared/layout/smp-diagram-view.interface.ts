import { SmpConnection, SmpDiagram, SmpSlotRef } from '../diagram/smp-types';
import { SmpDiagramLayout } from './smp-diagram-layout.model';
import { SmpInsertMarker } from './smp-insert-marker.model';
import { SmpPoint } from './smp-point.model';

export interface SmpDiagramView {
  readonly flowPitch: number;
  boundaryFromPoint: (d: SmpDiagram, layout: SmpDiagramLayout, pathId: string, p: SmpPoint) => number;
  computeInsertMarkers: (d: SmpDiagram, layout: SmpDiagramLayout) => SmpInsertMarker[];
  computeLayout: (d: SmpDiagram) => SmpDiagramLayout;
  connectionJacks: (c: SmpConnection, layout: SmpDiagramLayout, d: SmpDiagram) => SmpPoint[];
  connectionPath: (c: SmpConnection, layout: SmpDiagramLayout) => string | null;
  fitScale: (layout: SmpDiagramLayout, viewportW: number, viewportH: number) => number;
  hitSlot: (d: SmpDiagram, layout: SmpDiagramLayout, x: number, y: number) => SmpSlotRef | null;
}
