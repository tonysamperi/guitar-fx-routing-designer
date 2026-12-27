import { SmpBlockInstance, SmpDiagram, SmpIoRoles, SmpLanes, SmpLaneSlots, SmpLocatedInstance, SmpMergeModel, SmpPathModel, SMP_SCHEMA_VERSION, SmpSelectionKinds, SmpSlotRef, SmpSplitKinds, SmpSplitModel } from './smp-types';
import { SmpSlotRow } from './smp-slot-row.model';
import { SmpInsertAt } from './smp-insert-at.model';
import { SmpBranch } from './smp-branch.class';
export * from './smp-slot-row.model';
export * from './smp-insert-at.model';

export const SMP_DEFAULT_COLUMNS = 8;

export const SMP_MAX_COLUMNS = 16;

export const SMP_MIN_COLUMNS = 4;

export const SMP_MAX_PATHS = 4;

const lanes: readonly SmpLanes[] = [SmpLanes.A, SmpLanes.B];

export class SmpDiagramOperations {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  static addMerge(d: SmpDiagram, pathId: string, column?: number): SmpDiagram {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    if (!split || SmpDiagramOperations.findMerge(d, pathId)) {
      return d;
    }
    const lastB = (SmpDiagramOperations.findPath(d, pathId)?.lanes[SmpLanes.B] ?? []).reduce((last, block, index) => (block ? index : last), -1);
    const target = SmpDiagramOperations.clamp(column ?? split.column + 2, Math.max(split.column + 1, lastB + 1), d.columns);
    return SmpDiagramOperations._mutate(d, (x) => {
      x.merges.push({ column: target, id: SmpDiagramOperations.newId('mg'), pathId });
    });
  }

  static addPath(d: SmpDiagram, path: SmpPathModel): SmpDiagram {
    if (d.paths.length >= SMP_MAX_PATHS) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      x.paths.push(path);
    });
  }

  static addSplit(d: SmpDiagram, pathId: string, column: number, kind: SmpSplitKinds = SmpSplitKinds.Y): SmpDiagram {
    if (!SmpDiagramOperations.findPath(d, pathId) || SmpDiagramOperations.findSplit(d, pathId) || column < 0 || column > d.columns) {
      return d;
    }
    const target = SmpDiagramOperations.clamp(column, Math.min(1, d.columns), d.columns);
    return SmpDiagramOperations._mutate(d, (x) => {
      if (target === x.columns) {
        x.columns += 1;
        x.paths.forEach((path) => lanes.forEach((lane) => path.lanes[lane].push(null)));
      }
      x.splits.push({ column: target, id: SmpDiagramOperations.newId('sp'), kind, pathId });
    });
  }

  static clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  /** Clears a slot and closes the gap if the whole column became empty. */
  static clearSlot(d: SmpDiagram, ref: SmpSlotRef): SmpDiagram {
    return SmpDiagramOperations.removeColumn(SmpDiagramOperations.setSlot(d, ref, null), ref.pathId, ref.column);
  }

  /** Deep copy of a path (blocks, I/O, split, merge) inserted right below the original. */
  static clonePath(d: SmpDiagram, pathId: string): { diagram: SmpDiagram; id: string } | null {
    const index = d.paths.findIndex((p) => p.id === pathId);
    if (index < 0 || d.paths.length >= SMP_MAX_PATHS) {
      return null;
    }
    const copy = structuredClone(d.paths[index]);
    copy.id = SmpDiagramOperations.newId('path');
    copy.name = `${copy.name} (copy)`;
    const fresh = (b: SmpBlockInstance): SmpBlockInstance => ({ ...b, id: SmpDiagramOperations.newId('b') });
    copy.input = fresh(copy.input);
    copy.outputA = fresh(copy.outputA);
    copy.outputB = fresh(copy.outputB);
    for (const lane of lanes) {
      copy.lanes[lane] = copy.lanes[lane].map((b) => (b ? fresh(b) : null));
    }
    const diagram = SmpDiagramOperations._mutate(d, (x) => {
      x.paths.splice(index + 1, 0, copy);
      const split = SmpDiagramOperations.findSplit(d, pathId);
      const merge = SmpDiagramOperations.findMerge(d, pathId);
      if (split) {
        x.splits.push({ ...split, id: SmpDiagramOperations.newId('sp'), pathId: copy.id });
      }
      if (merge) {
        x.merges.push({ ...merge, id: SmpDiagramOperations.newId('mg'), pathId: copy.id });
      }
    });
    return { diagram, id: copy.id };
  }

  static createDiagram(name: string, paths: SmpPathModel[], columns: number = SMP_DEFAULT_COLUMNS): SmpDiagram {
    return {
      columns,
      description: '',
      id: SmpDiagramOperations.newId('dg'),
      merges: [],
      name,
      paths,
      schemaVersion: SMP_SCHEMA_VERSION,
      splits: [],
      tags: [],
      updatedAt: new Date().toISOString(),
    };
  }

  static createPath(
    name: string,
    input: SmpBlockInstance,
    outputA: SmpBlockInstance,
    outputB: SmpBlockInstance,
    columns: number = SMP_DEFAULT_COLUMNS,
  ): SmpPathModel {
    return {
      id: SmpDiagramOperations.newId('path'),
      input,
      lanes: { [SmpLanes.A]: SmpDiagramOperations.emptyLane(columns), [SmpLanes.B]: SmpDiagramOperations.emptyLane(columns) },
      name,
      outputA,
      outputB,
    };
  }

  /** Clones the block into the nearest slot on the same lane, preferring the adjacent right/left slot. */
  static duplicateBlock(d: SmpDiagram, id: string): { diagram: SmpDiagram; id: string } | null {
    const loc = SmpDiagramOperations.locate(d, id);
    if (loc?.kind !== SmpSelectionKinds.Block) {
      return null;
    }
    const copyId = SmpDiagramOperations.newId('b');
    const slot = loc.slot;
    const adjacent = [slot.column + 1, slot.column - 1]
      .filter((column) => column >= 0 && column < d.columns)
      .map((column) => ({ ...slot, column }));
    const canPlaceAdjacent = adjacent.some(
      (candidate) => SmpDiagramOperations.isSlotActive(d, candidate) && !SmpDiagramOperations.getBlockAt(d, candidate),
    );
    if (!canPlaceAdjacent && d.columns >= SMP_MAX_COLUMNS) {
      const sameLane = Array.from({ length: d.columns }, (_unused_, column) => column)
        .filter((column) => column !== slot.column)
        .sort((a, b) => Math.abs(a - slot.column) - Math.abs(b - slot.column) || a - b)
        .map((column) => ({ ...slot, column }));
      const fallback = sameLane.find(
        (candidate) => SmpDiagramOperations.isSlotActive(d, candidate) && !SmpDiagramOperations.getBlockAt(d, candidate),
      );
      if (!fallback) {
        return null;
      }
      const fallbackDiagram = SmpDiagramOperations.setSlot(d, fallback, { ...loc.block, id: copyId });
      return SmpDiagramOperations.locate(fallbackDiagram, copyId) ? { diagram: fallbackDiagram, id: copyId } : null;
    }

    const diagram = SmpDiagramOperations._mutate(d, (x) => {
      const current = SmpDiagramOperations.locate(x, id);
      if (current?.kind !== SmpSelectionKinds.Block) {
        return;
      }
      const copy: SmpBlockInstance = { ...current.block, id: copyId };
      const candidates = [current.slot.column + 1, current.slot.column - 1]
        .filter((column) => column >= 0 && column < x.columns)
        .map((column) => ({ ...current.slot, column }));
      const target = candidates.find(
        (candidate) => SmpDiagramOperations.isSlotActive(x, candidate) && !SmpDiagramOperations.getBlockAt(x, candidate),
      );
      if (target) {
        const path = SmpDiagramOperations.findPath(x, target.pathId);
        if (path) {
          path.lanes[target.lane][target.column] = copy;
        }
        return;
      }

      const insertAt = Math.min(current.slot.column + 1, x.columns);
      x.columns = Math.min(SMP_MAX_COLUMNS, x.columns + 1);
      x.paths.forEach((p) => {
        p.lanes[SmpLanes.A].splice(insertAt, 0, null);
        p.lanes[SmpLanes.B].splice(insertAt, 0, null);
        p.lanes[SmpLanes.A].length = x.columns;
        p.lanes[SmpLanes.B].length = x.columns;
      });
      x.splits.forEach((s) => {
        if (s.column >= insertAt) {
          s.column += 1;
        }
      });
      x.merges.forEach((m) => {
        if (m.column >= insertAt) {
          m.column += 1;
        }
      });
      const placed = { ...current.slot, column: insertAt };
      if (!SmpDiagramOperations.isSlotActive(x, placed)) {
        return;
      }
      const path = SmpDiagramOperations.findPath(x, placed.pathId);
      if (path) {
        path.lanes[placed.lane][placed.column] = copy;
      }
    });
    return SmpDiagramOperations.locate(diagram, copyId) ? { diagram, id: copyId } : null;
  }

  static emptyLane(columns: number): SmpLaneSlots {
    return Array.from({ length: columns }, () => null);
  }

  static findMerge(d: SmpDiagram, pathId: string): SmpMergeModel | undefined {
    return d.merges.find((m) => m.pathId === pathId);
  }

  static findPath(d: SmpDiagram, pathId: string): SmpPathModel | undefined {
    return d.paths.find((p) => p.id === pathId);
  }

  static findSplit(d: SmpDiagram, pathId: string): SmpSplitModel | undefined {
    return d.splits.find((s) => s.pathId === pathId);
  }

  static getBlockAt(d: SmpDiagram, ref: SmpSlotRef): SmpBlockInstance | null {
    return SmpDiagramOperations.findPath(d, ref.pathId)?.lanes[ref.lane][ref.column] ?? null;
  }

  /**
 * Inserts a new column of the path at `index` (blocks and junctions at/after it move right) and puts `block` in it.
 * Reuses the last column when it is empty on both lanes; otherwise grows the diagram. No-op when it cannot fit.
 */
  static insertBlockAt(d: SmpDiagram, at: SmpInsertAt, block: SmpBlockInstance): SmpDiagram {
    const path = SmpDiagramOperations.findPath(d, at.pathId);
    if (!path || at.index < 0 || at.index > d.columns) {
      return d;
    }
    const branchRange = SmpDiagramOperations._branchRange(d, { column: Math.min(at.index, Math.max(0, d.columns - 1)), lane: at.lane, pathId: at.pathId });
    if (branchRange && !at.shiftMerge && !at.shiftSplit && at.index < branchRange.end) {
      const branch = new SmpBranch(path.lanes[branchRange.lane].slice(branchRange.start, branchRange.end).filter((item): item is SmpBlockInstance => !!item));
      if (branch.items.length < branchRange.end - branchRange.start) {
        const index = Math.max(0, Math.min(at.index - branchRange.start, branch.items.length));
        return SmpDiagramOperations._mutate(d, (x) => {
          const target = SmpDiagramOperations.findPath(x, at.pathId);
          if (target) {
            SmpDiagramOperations._writeBranch(target.lanes[branchRange.lane], branchRange, branch.insert(index, block).blocks);
          }
        });
      }
    }
    const shifted = (column: number | undefined, follows: boolean): number | undefined =>
      column === undefined ? undefined : column > at.index || (column === at.index && follows) ? column + 1 : column;
    const splitColumn = shifted(SmpDiagramOperations.findSplit(d, at.pathId)?.column, at.shiftSplit);
    const mergeColumn = shifted(SmpDiagramOperations.findMerge(d, at.pathId)?.column, at.shiftMerge);

    const last = d.columns - 1;
    const canReuseLast =
      at.index <= last &&
      path.lanes[SmpLanes.A][last] === null &&
      path.lanes[SmpLanes.B][last] === null &&
      (splitColumn ?? 0) <= last &&
      (mergeColumn ?? 0) <= d.columns;
    const columns = canReuseLast ? d.columns : d.columns + 1;
    if (columns > SMP_MAX_COLUMNS) {
      return d;
    }

    const next = SmpDiagramOperations._mutate(d, (x) => {
      const p = SmpDiagramOperations.findPath(x, at.pathId);
      if (!p) {
        return;
      }
      for (const lane of lanes) {
        p.lanes[lane].splice(at.index, 0, null);
        if (canReuseLast) {
          p.lanes[lane].pop();
        }
      }
      x.columns = columns;
      const s = SmpDiagramOperations.findSplit(x, at.pathId);
      if (s && splitColumn !== undefined) {
        s.column = splitColumn;
      }
      const m = SmpDiagramOperations.findMerge(x, at.pathId);
      if (m && mergeColumn !== undefined) {
        m.column = mergeColumn;
      }
    });
    return SmpDiagramOperations.setSlot(next, { column: at.index, lane: at.lane, pathId: at.pathId }, block);
  }

  static isSlotActive(d: SmpDiagram, ref: SmpSlotRef): boolean {
    if (ref.column < 0 || ref.column >= d.columns || !SmpDiagramOperations.findPath(d, ref.pathId)) {
      return !1;
    }
    if (ref.lane === SmpLanes.A) {
      return !0;
    }
    const range = SmpDiagramOperations.laneRange(d, ref.pathId);
    return !!range && ref.column >= range.start && ref.column < range.end;
  }

  /** Half-open column range `[start, end)` in which lane B is active, or null when the path has no split. */
  static laneRange(d: SmpDiagram, pathId: string): { end: number; start: number } | null {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    if (!split) {
      return null;
    }
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    return { end: merge ? merge.column : d.columns, start: split.column };
  }

  static locate(d: SmpDiagram, id: string): SmpLocatedInstance | null {
    for (const p of d.paths) {
      const ios: [SmpBlockInstance, SmpIoRoles][] = [
        [p.input, SmpIoRoles.Input],
        [p.outputA, SmpIoRoles.OutputA],
        [p.outputB, SmpIoRoles.OutputB],
      ];
      for (const [block, role] of ios) {
        if (block.id === id) {
          return { block, kind: SmpSelectionKinds.Io, pathId: p.id, role };
        }
      }
      for (const lane of lanes) {
        const slots = p.lanes[lane];
        for (let column = 0; column < slots.length; column++) {
          const block = slots[column];
          if (block?.id === id) {
            return { block, kind: SmpSelectionKinds.Block, slot: { column, lane, pathId: p.id } };
          }
        }
      }
    }
    return null;
  }

  /** Moves a block to an active slot; swaps with the block already there. */
  static moveBlock(d: SmpDiagram, id: string, to: SmpSlotRef): SmpDiagram {
    const loc = SmpDiagramOperations.locate(d, id);
    if (loc?.kind !== SmpSelectionKinds.Block || !SmpDiagramOperations.isSlotActive(d, to)) {
      return d;
    }
    const from = loc.slot;
    if (from.pathId === to.pathId && from.lane === to.lane && from.column === to.column) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const source = SmpDiagramOperations._branchRange(x, from);
      const target = SmpDiagramOperations._branchRange(x, to);
      if (!source || !target) {
        return;
      }
      const sourcePath = SmpDiagramOperations.findPath(x, source.pathId);
      const targetPath = SmpDiagramOperations.findPath(x, target.pathId);
      if (!sourcePath || !targetPath) {
        return;
      }
      const sourceBranch = new SmpBranch(sourcePath.lanes[source.lane].slice(source.start, source.end).filter((block): block is SmpBlockInstance => !!block));
      const targetBranch = new SmpBranch(targetPath.lanes[target.lane].slice(target.start, target.end).filter((block): block is SmpBlockInstance => !!block));
      const sourceIndex = sourceBranch.blocks.findIndex((block) => block.id === id);
      if (sourceIndex < 0) {
        return;
      }
      const moving = sourceBranch.blocks[sourceIndex];
      const targetIndex = Math.max(0, Math.min(to.column - target.start, targetBranch.items.length));
      const sameBranch = source.pathId === target.pathId && source.lane === target.lane && source.start === target.start && source.end === target.end;
      const nextSource = sameBranch ? sourceBranch.move(sourceIndex, targetIndex) : sourceBranch.remove(sourceIndex);
      const nextTarget = sameBranch ? nextSource : targetBranch.insert(targetIndex, moving);
      SmpDiagramOperations._writeBranch(sourcePath.lanes[source.lane], source, nextSource.blocks);
      if (!sameBranch) {
        SmpDiagramOperations._writeBranch(targetPath.lanes[target.lane], target, nextTarget.blocks);
      }
    });
  }

  static moveMerge(d: SmpDiagram, pathId: string, column: number): SmpDiagram {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    if (!split || !merge) {
      return d;
    }
    // Never swallow lane-B blocks: the merge stops right after the last one.
    const lastB = (SmpDiagramOperations.findPath(d, pathId)?.lanes[SmpLanes.B] ?? []).reduce((last, b, i) => (b ? i : last), -1);
    const target = SmpDiagramOperations.clamp(column, Math.max(split.column + 1, lastB + 1), d.columns);
    if (target === merge.column) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const m = SmpDiagramOperations.findMerge(x, pathId);
      if (m) {
        m.column = target;
      }
    });
  }

  static moveSplit(d: SmpDiagram, pathId: string, column: number): SmpDiagram {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    if (!split) {
      return d;
    }
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    // Never swallow lane-B blocks: the split stops at the first one.
    const firstB = SmpDiagramOperations.findPath(d, pathId)?.lanes[SmpLanes.B].findIndex((b) => b !== null) ?? -1;
    const upper = Math.min(merge ? merge.column - 1 : d.columns - 1, firstB >= 0 ? firstB : Infinity);
    const target = SmpDiagramOperations.clamp(column, Math.min(1, upper), upper);
    if (target === split.column) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const s = SmpDiagramOperations.findSplit(x, pathId);
      if (s) {
        s.column = target;
      }
    });
  }

  static newId(prefix: string): string {
    const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    return `${prefix}_${uuid.replace(/-/g, '').slice(0, 10)}`;
  }

  static normalized(d: SmpDiagram): SmpDiagram {
    return SmpDiagramOperations._mutate(d, () => undefined);
  }

  /** Moves by columns / lane rows (rows skip lanes that are inactive at the target column). */
  static nudgeBlock(d: SmpDiagram, id: string, dColumn: number, dRow: number): SmpDiagram {
    const loc = SmpDiagramOperations.locate(d, id);
    if (loc?.kind !== SmpSelectionKinds.Block) {
      return d;
    }
    const column = SmpDiagramOperations.clamp(loc.slot.column + dColumn, 0, d.columns - 1);
    if (dRow === 0) {
      return SmpDiagramOperations.moveBlock(d, id, { ...loc.slot, column });
    }
    const rows = SmpDiagramOperations.slotRows(d);
    const start = rows.findIndex((r) => r.pathId === loc.slot.pathId && r.lane === loc.slot.lane);
    const step = Math.sign(dRow);
    for (let i = start + step; i >= 0 && i < rows.length; i += step) {
      const target: SmpSlotRef = { column, lane: rows[i].lane, pathId: rows[i].pathId };
      if (SmpDiagramOperations.isSlotActive(d, target)) {
        return SmpDiagramOperations.moveBlock(d, id, target);
      }
    }
    return d;
  }

  static removeBlock(d: SmpDiagram, id: string): SmpDiagram {
    const loc = SmpDiagramOperations.locate(d, id);
    if (loc?.kind !== SmpSelectionKinds.Block) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const range = SmpDiagramOperations._branchRange(x, loc.slot);
      const path = range && SmpDiagramOperations.findPath(x, range.pathId);
      if (!range || !path) {
        return;
      }
      const branch = new SmpBranch(path.lanes[range.lane].slice(range.start, range.end).filter((block): block is SmpBlockInstance => !!block));
      const index = branch.blocks.findIndex((block) => block.id === id);
      SmpDiagramOperations._writeBranch(path.lanes[range.lane], range, index < 0 ? branch.blocks : branch.remove(index).blocks);
    });
  }

  /**
 * Removes the empty column `column` of the path (blocks and junctions to its right move left).
 * No-op when the column holds a block on either lane or when it would collapse split and merge into each other.
 */
  static removeColumn(d: SmpDiagram, pathId: string, column: number): SmpDiagram {
    const path = SmpDiagramOperations.findPath(d, pathId);
    if (!path || column < 0 || column >= d.columns || path.lanes[SmpLanes.A][column] || path.lanes[SmpLanes.B][column]) {
      return d;
    }
    const shift = (c: number | undefined): number | undefined => (c !== undefined && c > column ? c - 1 : c);
    const split = shift(SmpDiagramOperations.findSplit(d, pathId)?.column);
    const merge = shift(SmpDiagramOperations.findMerge(d, pathId)?.column);
    if (split !== undefined && merge !== undefined && merge <= split) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const p = SmpDiagramOperations.findPath(x, pathId);
      if (!p) {
        return;
      }
      for (const lane of lanes) {
        p.lanes[lane].splice(column, 1);
        p.lanes[lane].push(null);
      }
      const s = SmpDiagramOperations.findSplit(x, pathId);
      if (s && split !== undefined) {
        s.column = split;
      }
      const m = SmpDiagramOperations.findMerge(x, pathId);
      if (m && merge !== undefined) {
        m.column = merge;
      }
    });
  }

  static removeMerge(d: SmpDiagram, pathId: string): SmpDiagram {
    return SmpDiagramOperations._mutate(d, (x) => {
      x.merges = x.merges.filter((m) => m.pathId !== pathId);
    });
  }

  static removePath(d: SmpDiagram, pathId: string): SmpDiagram {
    if (d.paths.length <= 1) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      x.paths = x.paths.filter((p) => p.id !== pathId);
    });
  }

  /** Removing the split also removes the merge and drops the B lane content. */
  static removeSplit(d: SmpDiagram, pathId: string, branchIndex?: number): SmpDiagram {
    const split = SmpDiagramOperations.findSplit(d, pathId);
    const path = SmpDiagramOperations.findPath(d, pathId);
    if (!split || !path) {
      return d;
    }
    const merge = SmpDiagramOperations.findMerge(d, pathId);
    const end = merge?.column ?? d.columns;
    const branches = [
      path.lanes[SmpLanes.A].slice(split.column, end).filter((block): block is SmpBlockInstance => !!block),
      path.lanes[SmpLanes.B].slice(split.column, end).filter((block): block is SmpBlockInstance => !!block),
    ];
    const chosen = branchIndex === undefined ? [] : branches[branchIndex] ?? [];
    if (!merge && branchIndex === undefined) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const target = SmpDiagramOperations.findPath(x, pathId);
      if (!target) {
        return;
      }
      for (let column = split.column; column < end; column++) {
        target.lanes[SmpLanes.A][column] = null;
        target.lanes[SmpLanes.B][column] = null;
      }
      chosen.forEach((block, offset) => {
        const column = split.column + offset;
        if (column < end) {
          target.lanes[SmpLanes.A][column] = block;
        }
      });
      if (!merge) {
        const selectedIndex = branchIndex ?? 0;
        const selectedOutput = [target.outputA, target.outputB][selectedIndex] ?? target.outputA;
        const secondaryOutput = [target.outputB, target.outputA][selectedIndex] ?? target.outputB;
        target.outputA = selectedOutput;
        target.outputB = { ...secondaryOutput, id: SmpDiagramOperations.newId('out') };
      }
      x.splits = x.splits.filter((item) => item.pathId !== pathId);
      x.merges = x.merges.filter((item) => item.pathId !== pathId);
    });
  }

  static renamePath(d: SmpDiagram, pathId: string, name: string): SmpDiagram {
    return SmpDiagramOperations._mutate(d, (x) => {
      const p = SmpDiagramOperations.findPath(x, pathId);
      if (p) {
        p.name = name;
      }
    });
  }

  /** Replaces the instance with the given id (slot block or I/O node), keeping its position. */
  static replaceInstance(d: SmpDiagram, id: string, replacement: SmpBlockInstance): SmpDiagram {
    const loc = SmpDiagramOperations.locate(d, id);
    if (!loc) {
      return d;
    }
    const next: SmpBlockInstance = { ...replacement, id };
    return SmpDiagramOperations._mutate(d, (x) => {
      const target = SmpDiagramOperations.locate(x, id);
      if (!target) {
        return;
      }
      const path = SmpDiagramOperations.findPath(x, target.kind === SmpSelectionKinds.Io ? target.pathId : target.slot.pathId);
      if (!path) {
        return;
      }
      if (target.kind === SmpSelectionKinds.Block) {
        path.lanes[target.slot.lane][target.slot.column] = next;
      } else {
        path[target.role] = next;
      }
    });
  }

  /** Shrinking drops blocks beyond the new column count. */
  static setColumns(d: SmpDiagram, columns: number): SmpDiagram {
    const target = SmpDiagramOperations.clamp(Math.round(columns), SMP_MIN_COLUMNS, SMP_MAX_COLUMNS);
    if (target === d.columns) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      x.columns = target;
    });
  }

  static setSlot(d: SmpDiagram, ref: SmpSlotRef, block: SmpBlockInstance | null): SmpDiagram {
    if (!SmpDiagramOperations.isSlotActive(d, ref)) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const path = SmpDiagramOperations.findPath(x, ref.pathId);
      if (path) {
        path.lanes[ref.lane][ref.column] = block;
      }
    });
  }

  static setSplitKind(d: SmpDiagram, pathId: string, kind: SmpSplitKinds): SmpDiagram {
    return SmpDiagramOperations._mutate(d, (x) => {
      const s = SmpDiagramOperations.findSplit(x, pathId);
      if (s) {
        s.kind = kind;
      }
    });
  }

  /** Vertical order of lanes: 1A, 1B, 2A, 2B ... */
  static slotRows(d: SmpDiagram): SmpSlotRow[] {
    return d.paths.flatMap((p) => lanes.map((lane) => ({ lane, pathId: p.id })));
  }

  static updateBlock(d: SmpDiagram, id: string, patch: Partial<Omit<SmpBlockInstance, 'id'>>): SmpDiagram {
    const loc = SmpDiagramOperations.locate(d, id);
    if (!loc) {
      return d;
    }
    return SmpDiagramOperations._mutate(d, (x) => {
      const target = SmpDiagramOperations.locate(x, id);
      if (target) {
        Object.assign(target.block, patch);
      }
    });
  }

  static updateMeta(d: SmpDiagram, patch: Partial<Pick<SmpDiagram, 'description' | 'name' | 'tags'>>): SmpDiagram {
    return { ...d, ...patch };
  }

  // ───────────────────────────────
  // PRIVATE STATIC METHODS
  // ───────────────────────────────

  private static _mutate(d: SmpDiagram, fn: (draft: SmpDiagram) => void): SmpDiagram {
    const draft = structuredClone(d);
    fn(draft);
    return SmpDiagramOperations._normalize(draft);
  }

  /** Keeps the draft consistent: lane lengths, split/merge bounds, B-lane blocks outside the active range. */
  private static _normalize(draft: SmpDiagram): SmpDiagram {
    const pathIds = new Set(draft.paths.map((p) => p.id));
    const seenSplits = new Set<string>();
    draft.splits = draft.splits
      .filter((s) => pathIds.has(s.pathId) && !seenSplits.has(s.pathId) && !!seenSplits.add(s.pathId))
      .map((s) => ({ ...s, column: SmpDiagramOperations.clamp(s.column, Math.min(1, draft.columns), draft.columns) }));

    const seenMerges = new Set<string>();
    draft.merges = draft.merges
      .filter((m) => !!SmpDiagramOperations.findSplit(draft, m.pathId) && !seenMerges.has(m.pathId) && !!seenMerges.add(m.pathId))
      .map((m) => {
        const split = SmpDiagramOperations.findSplit(draft, m.pathId);
        const min = (split?.column ?? 0) + 1;
        return { ...m, column: SmpDiagramOperations.clamp(m.column, min, draft.columns) };
      })
      .filter((m) => {
        const split = SmpDiagramOperations.findSplit(draft, m.pathId);
        return !!split && m.column > split.column;
      });

    for (const p of draft.paths) {
      for (const lane of lanes) {
        const slots = p.lanes[lane];
        slots.length = draft.columns;
        for (let i = 0; i < draft.columns; i++) {
          slots[i] ??= null;
        }
      }

      const split = SmpDiagramOperations.findSplit(draft, p.id);
      const merge = SmpDiagramOperations.findMerge(draft, p.id);
      if (split) {
        const oldSplit = split.column;
        const oldEnd = merge?.column ?? draft.columns;
        const trunk = p.lanes[SmpLanes.A].slice(0, oldSplit).filter((block): block is SmpBlockInstance => !!block);
        const branchA = p.lanes[SmpLanes.A].slice(oldSplit, oldEnd).filter((block): block is SmpBlockInstance => !!block);
        const branchB = p.lanes[SmpLanes.B].slice(oldSplit, oldEnd).filter((block): block is SmpBlockInstance => !!block);
        const tail = merge ? p.lanes[SmpLanes.A].slice(oldEnd).filter((block): block is SmpBlockInstance => !!block) : [];
        const newSplit = Math.max(1, trunk.length);
        const branchWidth = merge ? Math.max(1, branchA.length, branchB.length) : Math.max(branchA.length, branchB.length);
        const newMerge = merge ? newSplit + branchWidth : undefined;
        p.lanes[SmpLanes.A].fill(null);
        p.lanes[SmpLanes.B].fill(null);
        trunk.forEach((block, column) => (p.lanes[SmpLanes.A][column] = block));
        branchA.forEach((block, column) => (p.lanes[SmpLanes.A][newSplit + column] = block));
        branchB.forEach((block, column) => (p.lanes[SmpLanes.B][newSplit + column] = block));
        tail.forEach((block, column) => (p.lanes[SmpLanes.A][(newMerge ?? newSplit + branchWidth) + column] = block));
        split.column = newSplit;
        if (merge && newMerge !== undefined) {
          merge.column = newMerge;
        }
      } else {
        SmpDiagramOperations._compactRange(p.lanes[SmpLanes.A], 0, draft.columns);
      }
      for (let column = 0; column < draft.columns; column++) {
        if (!SmpDiagramOperations.isSlotActive(draft, { column, lane: SmpLanes.B, pathId: p.id })) {
          p.lanes[SmpLanes.B][column] = null;
        }
      }
    }

    const usedColumns = draft.paths.reduce((max, path) => {
      const lastBlock = Math.max(
        ...lanes.map((lane) => path.lanes[lane].reduce((last, block, column) => (block ? column + 1 : last), 0)),
      );
      const split = SmpDiagramOperations.findSplit(draft, path.id)?.column ?? 0;
      const merge = SmpDiagramOperations.findMerge(draft, path.id)?.column ?? 0;
      return Math.max(max, lastBlock, split + 1, merge + (SmpDiagramOperations.findMerge(draft, path.id) ? 1 : 0));
    }, 1);
    draft.columns = SmpDiagramOperations.clamp(usedColumns, SMP_MIN_COLUMNS, SMP_MAX_COLUMNS);
    draft.paths.forEach((path) =>
      lanes.forEach((lane) => {
        path.lanes[lane].length = draft.columns;
        for (let column = 0; column < draft.columns; column++) {
          path.lanes[lane][column] ??= null;
        }
      }),
    );
    return draft;
  }

  private static _compactRange(slots: SmpLaneSlots, start: number, end: number): void {
    const blocks = new SmpBranch(slots.slice(start, end).filter((block): block is SmpBlockInstance => !!block)).blocks;
    for (let column = start; column < end; column++) {
      slots[column] = blocks[column - start] ?? null;
    }
  }

  private static _branchRange(d: SmpDiagram, ref: SmpSlotRef): { end: number; lane: SmpLanes; pathId: string; start: number } | null {
    const split = SmpDiagramOperations.findSplit(d, ref.pathId);
    const merge = SmpDiagramOperations.findMerge(d, ref.pathId);
    if (!split) {
      return ref.lane === SmpLanes.A ? { end: d.columns, lane: ref.lane, pathId: ref.pathId, start: 0 } : null;
    }
    if (ref.lane === SmpLanes.B) {
      return { end: merge?.column ?? d.columns, lane: ref.lane, pathId: ref.pathId, start: split.column };
    }
    if (ref.column < split.column) {
      return { end: split.column, lane: ref.lane, pathId: ref.pathId, start: 0 };
    }
    if (merge && ref.column >= merge.column) {
      return { end: d.columns, lane: ref.lane, pathId: ref.pathId, start: merge.column };
    }
    return { end: merge?.column ?? d.columns, lane: ref.lane, pathId: ref.pathId, start: split.column };
  }

  private static _writeBranch(slots: SmpLaneSlots, range: { end: number; start: number }, blocks: readonly SmpBlockInstance[]): void {
    for (let column = range.start; column < range.end; column++) {
      slots[column] = blocks[column - range.start] ?? null;
    }
  }
}
