import { Component, inject, signal, viewChild } from '@angular/core';
import { SMP_MAX_PATHS } from './features/diagram-editor/shared/diagram/smp-diagram';
import { SmpSelectionKinds } from './features/diagram-editor/shared/diagram/smp-types';
import { SmpCanvasViewComponent } from './features/diagram-editor/components/canvas-view/smp-canvas-view.component';
import { SmpResponsiveDialogComponent } from './components/responsive-dialog/smp-responsive-dialog.component';
import { SmpExportBackgrounds, SmpGraphicExport } from './features/diagram-editor/shared/export/smp-graphic-export';
import { SmpInspectorComponent } from './features/diagram-editor/components/inspector/smp-inspector.component';
import { SmpChainsDialogComponent } from './features/diagram-editor/components/chains-dialog/smp-chains-dialog.component';
import { SmpPaletteDialogComponent } from './features/diagram-editor/components/palette-dialog/smp-palette-dialog.component';
import { SmpDiagramStore } from './features/diagram-editor/services/smp-diagram-store.service';
import { SmpLibraryStore } from './features/diagram-editor/services/smp-library-store.service';
import { SmpContextMenuComponent } from './features/diagram-editor/components/context-menu/smp-context-menu.component';
import { SmpDom } from './features/diagram-editor/shared/dom/smp-dom';
import { SmpSplitRemovalDialogComponent } from './features/diagram-editor/components/split-removal-dialog/smp-split-removal-dialog.component';

@Component({
  host: { '(document:keydown)': 'onKey($event)' },
  imports: [SmpCanvasViewComponent, SmpChainsDialogComponent, SmpContextMenuComponent, SmpInspectorComponent, SmpPaletteDialogComponent, SmpResponsiveDialogComponent, SmpSplitRemovalDialogComponent],
  selector: 'smp-root',
  templateUrl: './app.component.html',
})
export class SmpAppComponent {
  readonly background = signal(SmpExportBackgrounds.Dark);

  readonly lib = inject(SmpLibraryStore);

  readonly maxPaths = SMP_MAX_PATHS;

  readonly store = inject(SmpDiagramStore);

  private readonly _canvas = viewChild.required(SmpCanvasViewComponent);

  addPath(): void {
    this.store.addDefaultPath();
  }

  exportPng(): void {
    const exported = SmpGraphicExport.buildSvgExport(this._canvas().svgElement(), this.background());
    SmpGraphicExport.svgToPng(exported)
      .then((blob) => SmpGraphicExport.downloadBlob(blob, `${SmpGraphicExport.slugify(this.store.diagram().name)}.png`))
      .catch((e: unknown) => this.lib.notifyError(`PNG export failed: ${e instanceof Error ? e.message : String(e)}`));
  }

  exportSvg(): void {
    const exported = SmpGraphicExport.buildSvgExport(this._canvas().svgElement(), this.background());
    SmpGraphicExport.downloadBlob(SmpGraphicExport.svgBlob(exported.markup), `${SmpGraphicExport.slugify(this.store.diagram().name)}.svg`);
  }

  async onFile(ev: Event): Promise<void> {
    const input = ev.target;
    if (!(input instanceof HTMLInputElement) || !input.files?.length) {
      return;
    }
    for (const file of Array.from(input.files)) {
      this.lib.importText(await file.text());
    }
    input.value = '';
  }

  onKey(ev: KeyboardEvent): void {
    if (this.store.palette() || this.lib.dialogOpen()) {
      return;
    }
    const typing = SmpDom.isTypingTarget(ev.target);
    const mod = ev.metaKey || ev.ctrlKey;
    const key = ev.key.toLowerCase();

    if (mod && !typing && (key === 'z' || key === 'y')) {
      ev.preventDefault();
      if (key === 'y' || ev.shiftKey) {
        this.store.redo();
      } else {
        this.store.undo();
      }
      return;
    }
    if (typing || ev.altKey) {
      return;
    }
    if (mod && key === 'd') {
      ev.preventDefault();
      this.store.duplicateSelected();
      return;
    }
    if (mod) {
      return;
    }
    const arrows: Record<string, [number, number]> = {
      arrowdown: [0, 1],
      arrowleft: [-1, 0],
      arrowright: [1, 0],
      arrowup: [0, -1],
    };
    const move = arrows[key];
    if (move && this.store.selection()?.kind === SmpSelectionKinds.Block) {
      ev.preventDefault();
      this.store.nudgeSelected(move[0], move[1]);
    } else if (key === 'delete' || key === 'backspace') {
      this.store.removeSelected();
    } else if (key === 'escape') {
      this.store.closeInspector();
    }
  }

  openExportMenu(ev: MouseEvent): void {
    const el = ev.currentTarget;
    const rect = el instanceof HTMLElement ? el.getBoundingClientRect() : null;
    const x = rect ? rect.left : ev.clientX;
    const y = rect ? rect.bottom + 4 : ev.clientY;
    const show = (): void =>
      this.store.menu.set({
        items: [
          { label: 'Export JSON', run: () => this.lib.exportActive() },
          {
            checked: this.background() === SmpExportBackgrounds.Transparent,
            label: 'Transparent background',
            run: () => {
              this.background.set(
                this.background() === SmpExportBackgrounds.Dark ? SmpExportBackgrounds.Transparent : SmpExportBackgrounds.Dark,
              );
              show();
            },
            separatorBefore: !0,
          },
          { label: 'Export SVG', run: () => this.exportSvg() },
          { label: 'Export PNG', run: () => this.exportPng() },
        ],
        x,
        y,
      });
    show();
  }

  openMenu(ev: MouseEvent): void {
    const el = ev.currentTarget;
    const rect = el instanceof HTMLElement ? el.getBoundingClientRect() : null;
    this.store.menu.set({
      items: [
        { label: '+ Path', disabled: this.store.diagram().paths.length >= this.maxPaths, run: () => this.addPath() },
        { label: 'New', run: () => this.lib.create() },
        { label: 'My chains', run: () => this.lib.openDialog() },
        { label: 'Export', run: () => this.openExportMenu(ev) },
      ],
      x: rect?.left ?? ev.clientX,
      y: rect?.bottom ?? ev.clientY,
    });
  }
}
