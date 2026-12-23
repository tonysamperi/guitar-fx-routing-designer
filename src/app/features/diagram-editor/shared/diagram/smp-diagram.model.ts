import { SmpPathModel } from './smp-path-model.model';
import { SmpSplitModel } from './smp-split-model.model';
import { SmpMergeModel } from './smp-merge-model.model';

export interface SmpDiagram {
  columns: number;
  description: string;
  id: string;
  merges: SmpMergeModel[];
  name: string;
  paths: SmpPathModel[];
  schemaVersion: number;
  splits: SmpSplitModel[];
  tags: string[];
  updatedAt: string;
}
