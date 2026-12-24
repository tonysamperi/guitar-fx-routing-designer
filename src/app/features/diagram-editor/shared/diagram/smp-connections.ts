import { SmpDiagramOperations } from './smp-diagram';
import { SmpBlockInstance, SmpConnection, SmpDiagram, SmpLanes, SmpSignalModes, SmpSplitKinds } from './smp-types';

enum NodeKinds {
  Block,
  Merge,
  Split,
}

interface ChainItem {
  block?: SmpBlockInstance;
  id: string;
  key: number;
  kind: NodeKinds;
}

function outSignal(block: SmpBlockInstance, incoming: SmpSignalModes): SmpSignalModes {
  if (block.bypassed) {
    return incoming;
  }
  return block.signal;
}

export class SmpSignalConnections {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /**
 * Derives the wires of the graph. Empty slots are pass-through, so a wire may span several columns.
 * Signal rule: active blocks set their output mode, normal splits create two Mono branches, Stereo Y creates two Stereo branches, and a merge is Stereo if either branch is.
 */
  static computeConnections(d: SmpDiagram): SmpConnection[] {
    const out: SmpConnection[] = [];

    for (const path of d.paths) {
      const split = SmpDiagramOperations.findSplit(d, path.id);
      const merge = SmpDiagramOperations.findMerge(d, path.id);
      const range = SmpDiagramOperations.laneRange(d, path.id);

      const items: ChainItem[] = [];
      path.lanes[SmpLanes.A].forEach((block, column) => {
        if (block) {
          items.push({ block, id: block.id, key: column, kind: NodeKinds.Block });
        }
      });
      if (split) {
        items.push({ id: split.id, key: split.column - 0.5, kind: NodeKinds.Split });
      }
      if (split && merge) {
        items.push({ id: merge.id, key: merge.column - 0.5, kind: NodeKinds.Merge });
      }
      items.sort((a, b) => a.key - b.key);

      const link = (fromId: string, toId: string, lane: SmpLanes, signal: SmpSignalModes): void => {
        out.push({ fromId, lane, pathId: path.id, signal, toId });
      };

      let prevId = path.input.id;
      let signal = path.input.signal;
      let tail: { id: string; signal: SmpSignalModes } | null = null;

      for (const item of items) {
        if (item.kind === NodeKinds.Block && item.block) {
          link(prevId, item.id, SmpLanes.A, signal);
          signal = outSignal(item.block, signal);
          prevId = item.id;
        } else if (item.kind === NodeKinds.Split) {
          link(prevId, item.id, SmpLanes.A, signal);
          prevId = item.id;

          const splitSignal = split?.kind === SmpSplitKinds.StereoY ? SmpSignalModes.Stereo : SmpSignalModes.Mono;
          signal = splitSignal;
          let bPrev = item.id;
          let bSignal = splitSignal;
          if (range) {
            for (let column = range.start; column < range.end; column++) {
              const block = path.lanes[SmpLanes.B][column];
              if (block) {
                link(bPrev, block.id, SmpLanes.B, bSignal);
                bSignal = outSignal(block, bSignal);
                bPrev = block.id;
              }
            }
          }
          if (merge) {
            tail = { id: bPrev, signal: bSignal };
          } else {
            link(bPrev, path.outputB.id, SmpLanes.B, bSignal);
          }
        } else {
          link(prevId, item.id, SmpLanes.A, signal);
          if (tail) {
            link(tail.id, item.id, SmpLanes.B, tail.signal);
            signal = tail.signal === SmpSignalModes.Stereo ? SmpSignalModes.Stereo : signal;
          }
          prevId = item.id;
        }
      }
      link(prevId, path.outputA.id, SmpLanes.A, signal);
    }
    return out;
  }
}
