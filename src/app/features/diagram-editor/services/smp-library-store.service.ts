import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { ToastrService } from '@openng/ngx-toastr';
import { SmpDiagramSerialization } from '../shared/diagram/smp-serialization';
import { SmpDiagram } from '../shared/diagram/smp-types';
import { SmpGraphicExport } from '../shared/export/smp-graphic-export';
import { SmpDiagramPresets } from '../shared/presets/smp-presets';
import { SMP_KNOWN_DEF_IDS } from '../shared/registry/smp-registry';
import { SmpDiagramStore } from './smp-diagram-store.service';

const storageKey = 'ts-fx.library.v1';
const activeKey = 'ts-fx.active.v1';

/** Local library (localStorage). The active diagram is auto-saved on every change. */
@Injectable({ providedIn: 'root' })
export class SmpLibraryStore {
  // ───────────────────────────────
  // PUBLIC FIELDS
  // ───────────────────────────────

  readonly activeId = signal('');

  readonly diagrams = signal<SmpDiagram[]>([]);

  readonly dialogOpen = signal(!1);

  // ───────────────────────────────
  // PRIVATE FIELDS
  // ───────────────────────────────

  private _canPersist = !0;

  private readonly _store = inject(SmpDiagramStore);

  private readonly _toastr = inject(ToastrService);

  // ───────────────────────────────
  // CONSTRUCTOR
  // ───────────────────────────────

  constructor() {
    let list = this._read();
    if (list.length === 0) {
      list = SmpDiagramPresets.createPresets();
    }
    const savedActive = this._readStorage(activeKey);
    const active = list.find((d) => d.id === savedActive) ?? list[0];
    this.diagrams.set(list);
    this.activeId.set(active.id);
    this._store.load(active);

    effect(() => {
      const d = this._store.diagram();
      untracked(() => this._upsert(d));
    });
  }

  // ───────────────────────────────
  // PUBLIC INSTANCE METHODS
  // ───────────────────────────────

  closeDialog(): void {
    this.dialogOpen.set(!1);
  }

  create(): void {
    this._add(SmpDiagramPresets.createBlankDiagram());
  }

  notifyError(message: string): void {
    this._toastr.error(message);
  }

  notifySuccess(message: string): void {
    this._toastr.success(message);
  }

  notifyWarning(message: string): void {
    this._toastr.warning(message);
  }

  exportActive(): void {
    const d = this._store.diagram();
    SmpGraphicExport.downloadText(SmpDiagramSerialization.serializeDiagram(d), `${SmpGraphicExport.slugify(d.name)}.json`);
  }

  importText(text: string): void {
    const result = SmpDiagramSerialization.parseImport(text, { knownDefIds: SMP_KNOWN_DEF_IDS });
    const existing = new Set(this.diagrams().map((d) => d.id));
    const incoming = result.diagrams.map((d) => {
      const unique = existing.has(d.id) ? SmpDiagramSerialization.withFreshId(d) : d;
      existing.add(unique.id);
      return unique;
    });
    if (incoming.length > 0) {
      this.diagrams.update((list) => [...list, ...incoming]);
      this.open(incoming[0].id);
    }
    if (incoming.length > 0) {
      this.notifySuccess(`Imported ${incoming.length} diagram(s).`);
    }
    result.errors.forEach((error) => this.notifyError(`Import error: ${error}`));
    result.warnings.forEach((warning) => this.notifyWarning(`Import warning: ${warning}`));
    this._persist();
  }

  open(id: string): void {
    const d = this.diagrams().find((x) => x.id === id);
    this.dialogOpen.set(!1);
    if (d && d.id !== this.activeId()) {
      this.activeId.set(d.id);
      this._store.load(d);
      this._persist();
    }
  }

  openDialog(): void {
    this.dialogOpen.set(!0);
  }

  remove(id: string): void {
    const rest = this.diagrams().filter((d) => d.id !== id);
    if (rest.length === 0) {
      rest.push(SmpDiagramPresets.createBlankDiagram());
    }
    this.diagrams.set(rest);
    if (id === this.activeId()) {
      this.activeId.set(rest[0].id);
      this._store.load(rest[0]);
    }
    this._persist();
  }

  /** Restores the built-in examples (replaces those with the same id, adds missing ones). */
  resetPresets(): void {
    const presets = SmpDiagramPresets.createPresets();
    const ids = new Set(presets.map((p) => p.id));
    this.diagrams.update((list) => [...presets, ...list.filter((d) => !ids.has(d.id))]);
    if (ids.has(this.activeId())) {
      const active = presets.find((p) => p.id === this.activeId());
      if (active) {
        this._store.load(active);
      }
    }
    this._persist();
  }

  // ───────────────────────────────
  // PRIVATE INSTANCE METHODS
  // ───────────────────────────────

  private _add(d: SmpDiagram): void {
    this.dialogOpen.set(!1);
    this.diagrams.update((list) => [...list, d]);
    this.activeId.set(d.id);
    this._store.load(d);
    this._persist();
  }

  private _persist(): void {
    if (!this._canPersist) {
      return;
    }
    const storage = this._storage();
    if (!storage) {
      return;
    }
    try {
      storage.setItem(storageKey, SmpDiagramSerialization.serializeCollection(this.diagrams()));
      storage.setItem(activeKey, this.activeId());
    } catch {
      this.notifyError('Could not save to local storage (quota exceeded?). Export your work as JSON.');
    }
  }

  private _read(): SmpDiagram[] {
    const raw = this._readStorage(storageKey);
    if (!raw) {
      return [];
    }
    const result = SmpDiagramSerialization.parseImport(raw, { knownDefIds: SMP_KNOWN_DEF_IDS });
    if (result.errors.length || result.warnings.length || !result.diagrams.length) {
      this._canPersist = !1;
      this.notifyError('Stored data could not be fully read. Automatic saving is disabled to preserve the original data. Export your work as JSON.');
    }
    return result.diagrams;
  }

  private _readStorage(key: string): string | null {
    try {
      return this._storage()?.getItem(key) ?? null;
    } catch {
      this._canPersist = !1;
      this.notifyError('Could not read local storage. Automatic saving is disabled. Export your work as JSON.');
      return null;
    }
  }

  private _storage(): Storage | null {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }

  private _upsert(d: SmpDiagram): void {
    this.diagrams.update((list) => {
      const i = list.findIndex((x) => x.id === d.id);
      if (i < 0) {
        return [...list, d];
      }
      if (list[i] === d) {
        return list;
      }
      const copy = [...list];
      copy[i] = d;
      return copy;
    });
    this._persist();
  }
}
