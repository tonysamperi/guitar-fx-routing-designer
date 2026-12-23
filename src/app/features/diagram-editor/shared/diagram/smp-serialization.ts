import { SmpDiagramOperations } from './smp-diagram';
import { SmpDiagram, SMP_SCHEMA_VERSION } from './smp-types';
import { SmpValidationOptions, SmpDiagramValidation } from './smp-validation';
import { SmpDiagramCollection } from './smp-diagram-collection.model';
import { SmpImportResult } from './smp-import-result.model';
export * from './smp-diagram-collection.model';
export * from './smp-import-result.model';

export const SMP_COLLECTION_KIND = 'ts-fx.collection';

export class SmpDiagramSerialization {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /** Accepts a single diagram, a collection object or a bare array of diagrams. */
  static parseImport(text: string, options: SmpValidationOptions = {}): SmpImportResult {
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return { diagrams: [], errors: ['Not valid JSON'], warnings: [] };
    }

    let items: unknown[];
    if (Array.isArray(raw)) {
      items = raw;
    } else if (typeof raw === 'object' && raw !== null && 'diagrams' in raw && Array.isArray(raw.diagrams)) {
      items = raw.diagrams;
    } else {
      items = [raw];
    }

    const result: SmpImportResult = { diagrams: [], errors: [], warnings: [] };
    items.forEach((item, i) => {
      const parsed = SmpDiagramValidation.parseDiagram(item, options);
      const label = items.length > 1 ? `#${i + 1}: ` : '';
      if (parsed.diagram) {
        result.diagrams.push(parsed.diagram);
        result.warnings.push(...parsed.warnings.map((w) => label + w));
      } else {
        result.errors.push(...parsed.errors.map((e) => label + e));
      }
    });
    return result;
  }

  static serializeCollection(diagrams: readonly SmpDiagram[]): string {
    const collection: SmpDiagramCollection = { diagrams: [...diagrams], kind: SMP_COLLECTION_KIND, schemaVersion: SMP_SCHEMA_VERSION };
    return JSON.stringify(collection, null, 2);
  }

  static serializeDiagram(d: SmpDiagram): string {
    return JSON.stringify(d, null, 2);
  }

  static withFreshId(d: SmpDiagram): SmpDiagram {
    return { ...d, id: SmpDiagramOperations.newId('dg') };
  }
}
