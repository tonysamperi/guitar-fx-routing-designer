import { SmpInsertPoint } from './smp-insert-point.model';

export interface SmpInsertMarker extends SmpInsertPoint {
  key: string;
  x: number;
  y: number;
}
