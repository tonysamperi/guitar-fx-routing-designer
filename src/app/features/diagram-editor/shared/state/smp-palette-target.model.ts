import { SmpInsertAt } from '../diagram/smp-diagram';
import { SmpSlotRef } from '../diagram/smp-types';
import { SmpBlockKinds } from '../registry/smp-types';
import { SmpPaletteTargetKinds } from './smp-palette-target-kinds.enum';

export type SmpPaletteTarget =
  | { at: SmpInsertAt; kind: SmpPaletteTargetKinds.Insert }
  | { blockId: string; blockKind: SmpBlockKinds; kind: SmpPaletteTargetKinds.Io }
  | { kind: SmpPaletteTargetKinds.Slot; slot: SmpSlotRef };
