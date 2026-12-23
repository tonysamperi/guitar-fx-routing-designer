import { SmpIoRoles } from './smp-io-roles.enum';
import { SmpSelectionKinds } from './smp-selection-kinds.enum';
import { SmpBlockInstance } from './smp-block-instance.model';

export interface SmpLocatedIo {
  block: SmpBlockInstance;
  kind: SmpSelectionKinds.Io;
  pathId: string;
  role: SmpIoRoles;
}
