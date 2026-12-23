import { SmpLocatedInstance } from '../diagram/smp-types';
import { SmpResolvedSplit } from './smp-resolved-split.model';
import { SmpResolvedMerge } from './smp-resolved-merge.model';
import { SmpResolvedPath } from './smp-resolved-path.model';

export type SmpResolved = SmpLocatedInstance | SmpResolvedMerge | SmpResolvedPath | SmpResolvedSplit;
