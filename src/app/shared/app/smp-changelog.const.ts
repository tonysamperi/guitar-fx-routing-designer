import { SMP_APP_VERSION } from './smp-app-version.const';
import { SmpChangelogEntry } from './smp-changelog-entry.interface';

export const SMP_CHANGELOG: readonly SmpChangelogEntry[] = [
  {
    changes: [
      'A fresh visual identity for the editor, with a new header, menu and footer inspired by the Gilmouring design.',
      'An updated inspector that keeps the routing board in view while you edit a block, plus an Editing indicator in the status bar.',
      'Floating zoom controls and easier board navigation: drag the background or use the middle mouse button to pan, on desktop and touch screens.',
      'Duplicating a block now places the copy immediately beside the original in the same lane.',
      'Shorter, clearer block labels and a tidier block catalogue, with separate Amp and Cab blocks.',
      'Snappier menus: right-clicking another item opens its menu straight away, and one click selects a block even while a menu is open.',
      'A new vertical chain view: switch from the blue button beside Undo / Redo to run the signal path top-to-bottom, with spacing, wires and labels adapted to the layout.',
      'Dialog close buttons now share a consistent style and behaviour, with primary and neutral variants.',
      'A full-screen changelog, available from the version badge in the footer.',
    ],
    version: SMP_APP_VERSION,
  },
  {
    changes: [
      'First public release of the Gilmouring FX Routing Designer.',
    ],
    version: '1.0.0',
  },
];
