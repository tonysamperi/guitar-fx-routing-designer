import type { SmpBlockInstance } from '../diagram/smp-block-instance.model';
import { SmpSignalModes } from '../diagram/smp-signal-modes.enum';
import { SMP_BLOCK_CATALOG } from './smp-catalog';
import { SmpBlockCategories, SmpBlockDefinition, SmpBlockKinds } from './smp-types';
import { SmpDefQuery } from './smp-def-query.model';
import { SmpCreateBlockOptions } from './smp-create-block-options.model';
export * from './smp-def-query.model';
export * from './smp-create-block-options.model';

const smpLegacyBlockDefinitions: readonly SmpBlockDefinition[] = [
  {
    category: SmpBlockCategories.Input,
    defaultSignal: SmpSignalModes.Stereo,
    icon: 'input-path',
    id: 'in:spdif',
    keywords: ['digital'],
    kind: SmpBlockKinds.Input,
    label: 'S/PDIF',
  },
  {
    category: SmpBlockCategories.Input,
    defaultSignal: SmpSignalModes.Mono,
    icon: 'input-guitar',
    id: 'in:variax',
    keywords: [],
    kind: SmpBlockKinds.Input,
    label: 'Variax',
  },
  {
    category: SmpBlockCategories.Input,
    defaultSignal: SmpSignalModes.Mono,
    icon: 'input-guitar',
    id: 'in:variax-magnetics',
    keywords: ['pickup'],
    kind: SmpBlockKinds.Input,
    label: 'Variax Magnetics',
  },
  {
    category: SmpBlockCategories.Output,
    defaultSignal: SmpSignalModes.Stereo,
    icon: 'output-path',
    id: 'out:aes',
    keywords: ['digital'],
    kind: SmpBlockKinds.Output,
    label: 'AES/EBU',
  },
  {
    category: SmpBlockCategories.Output,
    defaultSignal: SmpSignalModes.Stereo,
    icon: 'output-path',
    id: 'out:l6link',
    keywords: ['digital', 'link'],
    kind: SmpBlockKinds.Output,
    label: 'L6 LINK',
  },
  {
    category: SmpBlockCategories.Output,
    defaultSignal: SmpSignalModes.Stereo,
    icon: 'output-path',
    id: 'out:spdif',
    keywords: ['digital'],
    kind: SmpBlockKinds.Output,
    label: 'S/PDIF',
  },
];

const byId = new Map([...SMP_BLOCK_CATALOG, ...smpLegacyBlockDefinitions].map((definition) => [definition.id, definition] as const));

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
      id: options.id ?? SmpBlockRegistry._newId('b'),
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

  // ───────────────────────────────
  // PRIVATE STATIC METHODS
  // ───────────────────────────────

  private static _newId(prefix: string): string {
    const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    return `${prefix}_${uuid.replace(/-/g, '').slice(0, 10)}`;
  }
}
