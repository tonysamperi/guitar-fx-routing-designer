import { SmpBlockCategories, SmpBlockKinds } from './smp-types';

export interface SmpDefQuery {
  category?: SmpBlockCategories | null;
  kind: SmpBlockKinds;
  text?: string;
}
