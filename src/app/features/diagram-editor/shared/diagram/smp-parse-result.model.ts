import { SmpDiagram } from './smp-types';

export interface SmpParseResult {
  diagram: SmpDiagram | null;
  errors: string[];
  warnings: string[];
}
