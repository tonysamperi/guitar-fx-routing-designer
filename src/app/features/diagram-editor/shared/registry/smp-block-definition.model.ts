import { SmpSignalModes } from '../diagram/smp-types';
import { SmpBlockKinds } from './smp-block-kinds.enum';
import { SmpBlockCategories } from './smp-block-categories.enum';

export interface SmpBlockDefinition {
  category: SmpBlockCategories;
  defaultSignal: SmpSignalModes;
  /** Key into the icon set. */
  icon: string;
  id: string;
  keywords?: string[];
  kind: SmpBlockKinds;
  label: string;
}
