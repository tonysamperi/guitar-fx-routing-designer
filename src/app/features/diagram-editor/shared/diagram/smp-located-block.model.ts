import { SmpSelectionKinds } from './smp-selection-kinds.enum';
import { SmpBlockInstance } from './smp-block-instance.model';
import { SmpSlotRef } from './smp-slot-ref.model';

export interface SmpLocatedBlock {
  block: SmpBlockInstance;
  kind: SmpSelectionKinds.Block;
  slot: SmpSlotRef;
}
