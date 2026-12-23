import { SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpBlockInstance, SmpSignalModes } from '../diagram/smp-types';
import { SMP_BLOCK_CATALOG } from './smp-catalog';
import { SmpBlockCategories, SmpBlockDefinition, SmpBlockKinds } from './smp-types';
import { SmpDefQuery } from './smp-def-query.model';
import { SmpCreateBlockOptions } from './smp-create-block-options.model';
export * from './smp-def-query.model';
export * from './smp-create-block-options.model';

const byId = new Map(SMP_BLOCK_CATALOG.map((d) => [d.id, d] as const));

export const SMP_KNOWN_DEF_IDS: ReadonlySet<string> = new Set(byId.keys());

const unknown: SmpBlockDefinition = {
  category: SmpBlockCategories.None,
  defaultSignal: SmpSignalModes.Mono,
  icon: 'x',
  id: 'unknown',
  kind: SmpBlockKinds.Process,
  label: 'Unknown',
};

export class SmpBlockRegistry {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  static categoriesOf(kind: SmpBlockKinds): SmpBlockCategories[] {
    return [...new Set(SMP_BLOCK_CATALOG.filter((d) => d.kind === kind).map((d) => d.category))];
  }

  static createBlock(defId: string, options: SmpCreateBlockOptions = {}): SmpBlockInstance {
    const def = SmpBlockRegistry.findDef(defId);
    const block: SmpBlockInstance = {
      bypassed: options.bypassed ?? !1,
      defId: def.id,
      id: options.id ?? SmpDiagramOperations.newId('b'),
      label: options.label ?? def.label,
      signal: options.signal ?? def.defaultSignal,
    };
    if (options.model) {
      block.model = options.model;
    }
    if (options.notes) {
      block.notes = options.notes;
    }
    return block;
  }

  static findDef(id: string): SmpBlockDefinition {
    return byId.get(id) ?? unknown;
  }

  /** "None" process block = clear the slot. */
  static isClearDef(def: SmpBlockDefinition): boolean {
    return def.kind === SmpBlockKinds.Process && def.category === SmpBlockCategories.None;
  }

  /** Split/Merge entries of the palette: they edit the graph instead of placing a block. */
  static isRoutingDef(def: SmpBlockDefinition): boolean {
    return def.category === SmpBlockCategories.Routing;
  }

  static searchDefs(query: SmpDefQuery): SmpBlockDefinition[] {
    const text = (query.text ?? '').trim().toLowerCase();
    return SMP_BLOCK_CATALOG.filter((d) => {
      if (d.kind !== query.kind || (query.category && d.category !== query.category)) {
        return !1;
      }
      if (!text) {
        return !0;
      }
      return [d.label, d.category, ...(d.keywords ?? [])].some((s) => s.toLowerCase().includes(text));
    });
  }
}
