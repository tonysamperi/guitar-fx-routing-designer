import { SMP_DEFAULT_COLUMNS, SMP_MAX_COLUMNS, SMP_MIN_COLUMNS, SmpDiagramOperations } from './smp-diagram';
import { SmpBlockInstance, SmpDiagram, SmpLanes, SmpLaneSlots, SmpMergeModel, SmpPathModel, SMP_SCHEMA_VERSION, SmpSignalModes, SmpSplitKinds, SmpSplitModel } from './smp-types';
import { SmpValidationOptions } from './smp-validation-options.model';
import { SmpParseResult } from './smp-parse-result.model';
export * from './smp-validation-options.model';
export * from './smp-parse-result.model';

type Rec = Record<string, unknown>;

export class SmpDiagramValidation {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /** Semantic checks on an already well-formed diagram. Returns human readable issues (empty when consistent). */
  static checkDiagram(d: SmpDiagram, options: SmpValidationOptions = {}): string[] {
    const issues: string[] = [];
    const ids = new Set<string>();
    for (const b of SmpDiagramValidation._collectBlocks(d)) {
      if (ids.has(b.id)) {
        issues.push(`Duplicate block id "${b.id}"`);
      }
      ids.add(b.id);
      if (options.knownDefIds && !options.knownDefIds.has(b.defId)) {
        issues.push(`Unknown block type "${b.defId}"`);
      }
    }
    for (const p of d.paths) {
      const split = SmpDiagramOperations.findSplit(d, p.id);
      const merge = SmpDiagramOperations.findMerge(d, p.id);
      if (merge && !split) {
        issues.push(`${p.name}: merge without split`);
      }
      if (split && merge && merge.column <= split.column) {
        issues.push(`${p.name}: merge must be after split`);
      }
    }
    return issues;
  }

  /** Structural parse + repair of untrusted data (import, localStorage). */
  static parseDiagram(raw: unknown, options: SmpValidationOptions = {}): SmpParseResult {
    const errors: string[] = [];
    if (!SmpDiagramValidation._isRec(raw)) {
      return { diagram: null, errors: ['Diagram is not an object'], warnings: [] };
    }
    const version = typeof raw['schemaVersion'] === 'number' ? raw['schemaVersion'] : SMP_SCHEMA_VERSION;
    if (version > SMP_SCHEMA_VERSION) {
      return { diagram: null, errors: [`Unsupported schemaVersion ${version} (max ${SMP_SCHEMA_VERSION})`], warnings: [] };
    }
    if (typeof raw['id'] !== 'string' || typeof raw['name'] !== 'string') {
      return { diagram: null, errors: ['Diagram needs string "id" and "name"'], warnings: [] };
    }
    if (!Array.isArray(raw['paths']) || raw['paths'].length === 0) {
      return { diagram: null, errors: ['Diagram needs at least one path'], warnings: [] };
    }

    const columns = SmpDiagramOperations.clamp(typeof raw['columns'] === 'number' ? Math.round(raw['columns']) : SMP_DEFAULT_COLUMNS, SMP_MIN_COLUMNS, SMP_MAX_COLUMNS);
    const paths = raw['paths']
      .map((p: unknown, i) => SmpDiagramValidation._parsePath(p, i, columns, errors))
      .filter((p): p is SmpPathModel => !!p);
    const splits = (Array.isArray(raw['splits']) ? raw['splits'] : [])
      .map((s: unknown, i) => SmpDiagramValidation._parseSplit(s, i, errors))
      .filter((s): s is SmpSplitModel => !!s);
    const merges = (Array.isArray(raw['merges']) ? raw['merges'] : [])
      .map((m: unknown, i) => SmpDiagramValidation._parseMerge(m, i, errors))
      .filter((m): m is SmpMergeModel => !!m);

    if (paths.length === 0) {
      return { diagram: null, errors: errors.length ? errors : ['No valid path'], warnings: [] };
    }

    const diagram = SmpDiagramOperations.normalized({
      columns,
      description: typeof raw['description'] === 'string' ? raw['description'] : '',
      id: raw['id'],
      merges,
      name: raw['name'],
      paths,
      schemaVersion: SMP_SCHEMA_VERSION,
      splits,
      tags: Array.isArray(raw['tags']) ? raw['tags'].filter((t: unknown): t is string => typeof t === 'string') : [],
      updatedAt: typeof raw['updatedAt'] === 'string' ? raw['updatedAt'] : new Date().toISOString(),
    });

    // Structural problems on single items are non-fatal: the item is dropped and reported.
    return { diagram, errors: [], warnings: [...errors, ...SmpDiagramValidation.checkDiagram(diagram, options)] };
  }

  // ───────────────────────────────
  // PRIVATE STATIC METHODS
  // ───────────────────────────────

  private static _collectBlocks(d: SmpDiagram): SmpBlockInstance[] {
    return d.paths.flatMap((p) => [
      p.input,
      p.outputA,
      p.outputB,
      ...p.lanes[SmpLanes.A].filter((b): b is SmpBlockInstance => !!b),
      ...p.lanes[SmpLanes.B].filter((b): b is SmpBlockInstance => !!b),
    ]);
  }

  private static _isRec(v: unknown): v is Rec {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
  }

  private static _oneOf<T extends string>(values: readonly T[], v: unknown): T | undefined {
    return values.find((x) => x === v);
  }

  private static _parseBlock(raw: unknown, where: string, errors: string[]): SmpBlockInstance | null {
    if (!SmpDiagramValidation._isRec(raw)) {
      errors.push(`${where}: block is not an object`);
      return null;
    }
    if (typeof raw['id'] !== 'string' || typeof raw['defId'] !== 'string') {
      errors.push(`${where}: block needs string "id" and "defId"`);
      return null;
    }
    const block: SmpBlockInstance = {
      bypassed: raw['bypassed'] === !0,
      defId: raw['defId'],
      id: raw['id'],
      label: typeof raw['label'] === 'string' ? raw['label'] : '',
      signal: SmpDiagramValidation._oneOf(Object.values(SmpSignalModes), raw['signal']) ?? SmpSignalModes.Mono,
    };
    if (typeof raw['model'] === 'string') {
      block.model = raw['model'];
    }
    if (typeof raw['notes'] === 'string') {
      block.notes = raw['notes'];
    }
    if (typeof raw['tag'] === 'string') {
      block.tag = raw['tag'];
    }
    return block;
  }

  private static _parseLane(raw: unknown, columns: number, where: string, errors: string[]): SmpLaneSlots {
    const slots: SmpLaneSlots = Array.from({ length: columns }, () => null);
    if (!Array.isArray(raw)) {
      errors.push(`${where}: lane is not an array`);
      return slots;
    }
    raw.slice(0, columns).forEach((item: unknown, i) => {
      slots[i] = item === null || item === undefined ? null : SmpDiagramValidation._parseBlock(item, `${where}[${i}]`, errors);
    });
    return slots;
  }

  private static _parseMerge(raw: unknown, index: number, errors: string[]): SmpMergeModel | null {
    if (!SmpDiagramValidation._isRec(raw) || typeof raw['pathId'] !== 'string' || typeof raw['column'] !== 'number') {
      errors.push(`merges[${index}]: invalid merge`);
      return null;
    }
    return {
      column: Math.round(raw['column']),
      id: typeof raw['id'] === 'string' ? raw['id'] : `mg_${index}`,
      pathId: raw['pathId'],
    };
  }

  private static _parsePath(raw: unknown, index: number, columns: number, errors: string[]): SmpPathModel | null {
    const where = `paths[${index}]`;
    if (!SmpDiagramValidation._isRec(raw) || typeof raw['id'] !== 'string') {
      errors.push(`${where}: invalid path`);
      return null;
    }
    const lanes = SmpDiagramValidation._isRec(raw['lanes']) ? raw['lanes'] : {};
    const input = SmpDiagramValidation._parseBlock(raw['input'], `${where}.input`, errors);
    const outputA = SmpDiagramValidation._parseBlock(raw['outputA'], `${where}.outputA`, errors);
    const outputB = SmpDiagramValidation._parseBlock(raw['outputB'], `${where}.outputB`, errors);
    if (!input || !outputA || !outputB) {
      return null;
    }
    return {
      id: raw['id'],
      input,
      lanes: {
        [SmpLanes.A]: SmpDiagramValidation._parseLane(lanes[SmpLanes.A], columns, `${where}.lanes.A`, errors),
        [SmpLanes.B]: SmpDiagramValidation._parseLane(lanes[SmpLanes.B], columns, `${where}.lanes.B`, errors),
      },
      name: typeof raw['name'] === 'string' ? raw['name'] : `Path ${index + 1}`,
      outputA,
      outputB,
    };
  }

  private static _parseSplit(raw: unknown, index: number, errors: string[]): SmpSplitModel | null {
    if (!SmpDiagramValidation._isRec(raw) || typeof raw['pathId'] !== 'string' || typeof raw['column'] !== 'number') {
      errors.push(`splits[${index}]: invalid split`);
      return null;
    }
    return {
      column: Math.round(raw['column']),
      id: typeof raw['id'] === 'string' ? raw['id'] : `sp_${index}`,
      kind: SmpDiagramValidation._oneOf(Object.values(SmpSplitKinds), raw['kind']) ?? SmpSplitKinds.Y,
      pathId: raw['pathId'],
    };
  }
}
