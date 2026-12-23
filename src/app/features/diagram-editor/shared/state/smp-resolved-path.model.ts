import { SmpPathModel, SmpSelectionKinds } from '../diagram/smp-types';

export interface SmpResolvedPath {
  kind: SmpSelectionKinds.Path;
  path: SmpPathModel;
}
