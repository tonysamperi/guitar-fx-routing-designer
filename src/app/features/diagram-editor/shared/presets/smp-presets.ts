import { SMP_DEFAULT_COLUMNS, SmpDiagramOperations } from '../diagram/smp-diagram';
import { SmpDiagram, SmpLanes, SmpPathModel, SmpSignalModes, SmpSplitKinds } from '../diagram/smp-types';
import { SmpCreateBlockOptions, SmpBlockRegistry } from '../registry/smp-registry';

/** `defId`, optional custom label, optional overrides. */
type Item = [defId: string, label?: string, options?: SmpCreateBlockOptions] | null;

interface IoSpec {
  defId: string;
  label?: string;
}

interface PathSpec {
  a: Item[];
  b?: Item[];
  input: IoSpec;
  merge?: number;
  name: string;
  outputA: IoSpec;
  outputB?: IoSpec;
  split?: { column: number; kind: SmpSplitKinds };
}

const io = (spec: IoSpec) => SmpBlockRegistry.createBlock(spec.defId, { label: spec.label });

function build(id: string, name: string, description: string, tags: string[], specs: PathSpec[]): SmpDiagram {
  const paths = specs.map((s) => SmpDiagramOperations.createPath(s.name, io(s.input), io(s.outputA), io(s.outputB ?? { defId: 'out:quarter' }), SMP_DEFAULT_COLUMNS));
  let d: SmpDiagram = { ...SmpDiagramOperations.createDiagram(name, paths), description, id, tags };

  // Split / merge first: lane B slots are only writable inside the active range.
  specs.forEach((s, i) => {
    if (s.split) {
      d = SmpDiagramOperations.addSplit(d, paths[i].id, s.split.column, s.split.kind);
    }
    if (s.merge !== undefined) {
      d = SmpDiagramOperations.addMerge(d, paths[i].id, s.merge);
    }
  });
  specs.forEach((s, i) => {
    const place = (items: Item[] | undefined, lane: SmpLanes): void => {
      items?.forEach((item, column) => {
        if (item) {
          const [defId, label, options] = item;
          d = SmpDiagramOperations.setSlot(d, { column, lane, pathId: paths[i].id }, SmpBlockRegistry.createBlock(defId, { label, ...options }));
        }
      });
    };
    place(s.a, SmpLanes.A);
    place(s.b, SmpLanes.B);
  });
  return d;
}

const stereo = { signal: SmpSignalModes.Stereo };

export class SmpDiagramPresets {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  static createBlankDiagram(name = 'Untitled chain'): SmpDiagram {
    return SmpDiagramOperations.createDiagram(name, [SmpDiagramPresets.createDefaultPath('Path 1')]);
  }

  static createDefaultPath(name: string, columns: number = SMP_DEFAULT_COLUMNS): SmpPathModel {
    return SmpDiagramOperations.createPath(
      name,
      SmpBlockRegistry.createBlock('in:guitar'),
      SmpBlockRegistry.createBlock('out:quarter'),
      SmpBlockRegistry.createBlock('out:quarter'),
      columns,
    );
  }

  static createPresets(): SmpDiagram[] {
    return [
      build(
        'preset_dual_amp_stereo',
        'Dual Amp Stereo',
        'One guitar into two amps (split Y), panned hard L/R and merged back to a stereo ambience chain.',
        ['preset', 'stereo', 'dual amp'],
        [
          {
            a: [
              ['fx:dynamics', 'Comp'],
              ['fx:distortion', 'Scream'],
              ['fx:amp-cab', 'AC30'],
              ['fx:eq', 'Cut'],
              ['fx:volume-pan', 'Pan L', stereo],
              ['fx:eq', 'Master EQ'],
              ['fx:delay', 'Transistor'],
              ['fx:reverb', 'Plate'],
            ],
            b: [
              null,
              null,
              ['fx:amp-cab', 'Twin'],
              ['fx:modulation', 'Tremolo'],
              ['fx:volume-pan', 'Pan R', stereo],
            ],
            input: { defId: 'in:guitar' },
            merge: 5,
            name: 'Path 1',
            outputA: { defId: 'out:quarter', label: 'Stereo Out' },
            split: { column: 2, kind: SmpSplitKinds.Y },
          },
        ],
      ),
      build(
        'preset_4cm_pedalboard',
        '4CM Pedalboard',
        'Four cable method: pedals into the amp front, amp FX loop returned through time-based effects.',
        ['preset', 'pedalboard', '4cm'],
        [
          {
            a: [
              ['fx:wah', 'Cry Baby'],
              ['fx:dynamics', 'Comp'],
              ['fx:distortion', 'TS9'],
              ['fx:distortion', 'Klon'],
              ['fx:send-return', 'Send (4CM)'],
            ],
            input: { defId: 'in:guitar' },
            name: 'Path 1',
            outputA: { defId: 'out:quarter', label: 'To Amp In' },
          },
          {
            a: [
              ['fx:eq', 'Tone'],
              ['fx:modulation', 'Chorus'],
              ['fx:delay', 'Dual Delay'],
              ['fx:reverb', 'Big Sky'],
              ['fx:volume-pan', 'Level', stereo],
            ],
            input: { defId: 'in:return-1-2', label: 'Amp FX Send' },
            name: 'Path 2',
            outputA: { defId: 'out:send-1-2', label: 'To Amp Return' },
          },
        ],
      ),
      build(
        'preset_wet_dry_wet',
        'Wet/Dry/Wet',
        'Dry amp on its own output; wet branch (split, no merge) goes to a separate stereo pair of amps.',
        ['preset', 'wet-dry-wet', 'separate outputs'],
        [
          {
            a: [
              ['fx:dynamics', 'Gate'],
              ['fx:distortion', 'Minotaur'],
              ['fx:amp-cab', 'Dry Amp'],
              ['fx:eq', 'Dry EQ'],
            ],
            b: [
              null,
              null,
              ['fx:delay', 'Dual Delay'],
              ['fx:modulation', 'Chorus'],
              ['fx:reverb', 'Hall'],
              ['fx:volume-pan', 'Wet Level', stereo],
            ],
            input: { defId: 'in:guitar' },
            name: 'Path 1',
            outputA: { defId: 'out:quarter', label: 'Dry Amp' },
            outputB: { defId: 'out:send-1-2', label: 'Wet Amps L/R' },
            split: { column: 2, kind: SmpSplitKinds.AB },
          },
        ],
      ),
    ];
  }
}
