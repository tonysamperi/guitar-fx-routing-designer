import { SmpMenuItem } from './smp-menu-item.model';

export interface SmpContextMenuState {
  items: SmpMenuItem[];
  x: number;
  y: number;
}
