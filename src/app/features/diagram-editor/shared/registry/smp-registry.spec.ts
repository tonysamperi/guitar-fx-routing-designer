import { describe, expect, it } from 'vitest';
import { SMP_BLOCK_CATALOG } from './smp-catalog';
import { SmpIconRegistry } from './smp-icon-registry.class';
import { SMP_KNOWN_DEF_IDS, SmpBlockRegistry } from './smp-registry';

describe('SmpBlockRegistry', () => {
  it('exposes the approved Figma I/O types in the palette catalogue', () => {
    const definitions = new Map(SMP_BLOCK_CATALOG.map((definition) => [definition.id, definition] as const));

    expect(definitions.get('in:xlr')?.icon).toBe('input-xlr');
    expect(definitions.get('in:path')?.icon).toBe('input-path');
    expect(definitions.get('out:none')?.icon).toBe('output-none');
    expect(definitions.get('out:phones')?.icon).toBe('output-phones');
  });

  it('includes all Figma processing types that were missing from the palette', () => {
    const definitions = new Map(SMP_BLOCK_CATALOG.map((definition) => [definition.id, definition] as const));

    expect(definitions.get('fx:combo')?.icon).toBe('block-combo');
    expect(definitions.get('fx:multi-fx')?.icon).toBe('block-multi-fx');
  });

  it('resolves a Figma asset for every visible catalogue entry', () => {
    SMP_BLOCK_CATALOG.forEach((definition) => {
      expect(SmpIconRegistry.iconAsset(definition.icon)).toBeDefined();
    });
  });

  it('keeps removed I/O definition IDs resolvable for saved diagrams', () => {
    const legacyIds = ['in:spdif', 'in:variax', 'in:variax-magnetics', 'out:aes', 'out:l6link', 'out:spdif'];

    legacyIds.forEach((id) => {
      expect(SMP_BLOCK_CATALOG.some((definition) => definition.id === id)).toBe(!1);
      expect(SMP_KNOWN_DEF_IDS.has(id)).toBe(!0);
      expect(SmpBlockRegistry.findDef(id).id).toBe(id);
      expect(SmpBlockRegistry.createBlock(id).defId).toBe(id);
    });
  });
});
