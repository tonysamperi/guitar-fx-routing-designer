export * from './smp-io-roles.enum';
export * from './smp-lanes.enum';
export * from './smp-selection-kinds.enum';
export * from './smp-signal-modes.enum';
export * from './smp-split-kinds.enum';
export * from './smp-block-instance.model';
export * from './smp-lane-slots.model';
export * from './smp-path-model.model';
export * from './smp-split-model.model';
export * from './smp-merge-model.model';
export * from './smp-diagram.model';
export * from './smp-slot-ref.model';
export * from './smp-selection.model';
export * from './smp-located-block.model';
export * from './smp-located-io.model';
export * from './smp-located-instance.model';
export * from './smp-connection.model';
export * from './smp-item.type';
export * from './smp-branch.class';
export * from './smp-path.class';
export * from './smp-split.class';

/**
 * Domain types of the signal-chain diagram.
 * Pure data: no Angular, no rendering, no registry knowledge (blocks reference a definition by `defId`).
 */

export const SMP_SCHEMA_VERSION = 1;
