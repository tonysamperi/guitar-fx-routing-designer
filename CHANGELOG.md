# Changelog

All notable changes to this project are documented in this file. The in-app changelog shows the editorial highlights only; this file also records technical changes.

## 1.1.0

### Editorial

- A fresh visual identity for the editor, with a new header, menu and footer inspired by the Gilmouring design.
- An updated inspector that keeps the routing board in view while you edit a block, plus an Editing indicator in the status bar.
- Floating zoom controls and easier board navigation: drag the background or use the middle mouse button to pan, on desktop and touch screens.
- Duplicating a block now places the copy immediately beside the original in the same lane.
- Shorter, clearer block labels and a tidier block catalogue, with separate Amp and Cab blocks.
- Optional tags on block cards, so you can label and identify effects in your chain.
- Snappier menus: right-clicking another item opens its menu straight away, and one click selects a block even while a menu is open.
- A new vertical chain view: switch from the blue button beside Undo / Redo to run the signal path top-to-bottom, with spacing, wires and labels adapted to the layout.
- A full-screen changelog, available from the version badge in the footer.

### Technical

- Migrated the UI styling to Tailwind CSS 4 and daisyUI 5 with the `gilmouring` theme and Google Fonts (`Archivo Black`, `JetBrains Mono`, `Space Grotesk`).
- Renamed the package to `@gilmouring/guitar-fx-routing-designer` and centralised the displayed app version on `package.json` via `resolveJsonModule`.
- Moved layout components under `src/app/components/layout/`, added generic `smp-header`, `smp-header-menu` and `smp-footer` components, and moved zoom controls onto the canvas.
- Extended `smp-responsive-dialog` with `panelClass`, `modal` (pass-through overlay support) and `fullScreen`.
- Restructured the Diagram help modal as a wider, bordered two-column reference table and removed its duplicate version label.
- Added configurable category abbreviations (`SmpCategoryMeta.abbr`) and removed `Amp+Cab` (`fx:amp-cab`) from the registry, enum, catalogue, icons and presets.
- Fixed adjacent same-lane placement in `SmpDiagramOperations.duplicateBlock`, suppressed inspector opening on right-click and duplication, and forwarded clicks/right-clicks through the context-menu backdrop.
- Added background drag and middle-mouse panning with `touch-action: none` and `auxclick` suppression on the canvas.
- Split layout geometry into `SmpHorizontalView` and `SmpVerticalView` behind a thin `SmpLayoutOperations` facade, with shared topology in `SmpDiagramViewBase`, per-view geometry constants and `SmpViewModes`; added orientation-aware hit testing, junction snapping, fit-to-height and the view toggle to the toolbar and store.
- Kept the dotted canvas grid fixed to the viewport at every zoom level by generating the SVG dot pattern only in `SmpGraphicExport` for dark-background exports.
- Added regression tests for duplicate placement, store selection/inspector behaviour, SVG export and both layout views.

## 1.0.0

- First public release of the Gilmouring FX Routing Designer.
