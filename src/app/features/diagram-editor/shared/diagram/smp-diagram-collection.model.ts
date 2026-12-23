import { SmpDiagram } from './smp-types';
import type { SMP_COLLECTION_KIND } from './smp-serialization';

export interface SmpDiagramCollection {
  diagrams: SmpDiagram[];
  kind: typeof SMP_COLLECTION_KIND;
  schemaVersion: number;
}

