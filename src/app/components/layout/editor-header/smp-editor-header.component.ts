import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import { SmpHeaderComponent } from '../header/smp-header.component';
import { SmpHeaderMenuComponent, SmpHeaderMenuItem, SmpHeaderMenuSelection } from '../header-menu/smp-header-menu.component';

@Component({
  imports: [SmpHeaderComponent, SmpHeaderMenuComponent],
  selector: 'smp-editor-header',
  styleUrl: './smp-editor-header.component.scss',
  templateUrl: './smp-editor-header.component.html',
})
export class SmpEditorHeaderComponent {
  readonly addPathRequested = output<void>();

  readonly chainName = input.required<string>();

  readonly chainSettingsRequested = output<void>();

  readonly chainsRequested = output<void>();

  readonly createRequested = output<void>();

  readonly exportActionRequested = output<SmpHeaderMenuItem>();

  readonly exportMenuRequested = output<MouseEvent>();

  readonly fileSelected = output<Event>();

  readonly maxPathsReached = input(!1);

  readonly menuItems = computed<readonly SmpHeaderMenuItem[]>(() => [
    { id: 'add-path', label: '+ PATH', tone: 'primary', disabled: this.maxPathsReached() },
    { id: 'new', label: 'NEW' },
    { id: 'my-chains', label: 'MY CHAINS' },
    { id: 'import', label: 'IMPORT' },
    {
      children: [
        { id: 'export-json', label: 'Export JSON' },
        { checked: this.transparentExport(), id: 'export-background', label: 'Transparent background' },
        { id: 'export-svg', label: 'Export SVG' },
        { id: 'export-png', label: 'Export PNG' },
      ],
      id: 'export',
      label: 'EXPORT',
      tone: 'ghost',
    },
  ]);

  readonly mobileMenuOpenChanged = output<boolean>();

  readonly transparentExport = input(!1);

  private readonly _fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  onMenuSelection(selection: SmpHeaderMenuSelection): void {
    const actionById = new Map<string, () => void>([
      ['add-path', () => this.addPathRequested.emit()],
      ['export', () => this.exportMenuRequested.emit(selection.event)],
      ['export-background', () => this.exportActionRequested.emit(selection.item)],
      ['export-json', () => this.exportActionRequested.emit(selection.item)],
      ['export-png', () => this.exportActionRequested.emit(selection.item)],
      ['export-svg', () => this.exportActionRequested.emit(selection.item)],
      ['import', () => this.requestImport()],
      ['my-chains', () => this.chainsRequested.emit()],
      ['new', () => this.createRequested.emit()],
    ]);

    actionById.get(selection.item.id)?.();
  }

  requestImport(): void {
    this._fileInput().nativeElement.click();
  }
}
