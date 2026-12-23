import { SmpDiagram } from './smp-types';

export interface SmpImportResult {
  diagrams: SmpDiagram[];
  errors: string[];
  warnings: string[];
}
