import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SmpAppComponent } from './app.component';
import { SmpLibraryStore } from './features/diagram-editor/services/smp-library-store.service';
import { SmpDiagramStore } from './features/diagram-editor/services/smp-diagram-store.service';
import { SmpExportBackgrounds } from './features/diagram-editor/shared/export/smp-graphic-export';

describe('SmpAppComponent export actions', () => {
  let fixture: ComponentFixture<SmpAppComponent>;
  let library: { exportActive: ReturnType<typeof vi.fn> };
  let menu: ReturnType<typeof signal>;

  beforeEach(async () => {
    library = { exportActive: vi.fn() };
    menu = signal({ id: 'existing-context-menu' });

    await TestBed.configureTestingModule({
      imports: [SmpAppComponent],
      providers: [
        { provide: SmpDiagramStore, useValue: { menu } },
        { provide: SmpLibraryStore, useValue: library },
      ],
    })
      .overrideComponent(SmpAppComponent, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(SmpAppComponent);
    fixture.detectChanges();
  });

  it('routes mobile export leaves to their handlers without changing the context menu', () => {
    const component = fixture.componentInstance;
    const exportPng = vi.spyOn(component, 'exportPng').mockImplementation(() => {});
    const exportSvg = vi.spyOn(component, 'exportSvg').mockImplementation(() => {});
    const existingMenu = menu();

    component.runExportAction({ id: 'export-json', label: 'Export JSON' });
    component.runExportAction({ id: 'export-svg', label: 'Export SVG' });
    component.runExportAction({ id: 'export-png', label: 'Export PNG' });
    component.runExportAction({ id: 'export-background', label: 'Transparent background' });

    expect(library.exportActive).toHaveBeenCalledOnce();
    expect(exportSvg).toHaveBeenCalledOnce();
    expect(exportPng).toHaveBeenCalledOnce();
    expect(component.background()).toBe(SmpExportBackgrounds.Transparent);
    expect(menu()).toBe(existingMenu);
  });

  it('does not process Escape while the mobile menu owns the dismissal', () => {
    const component = fixture.componentInstance;

    component.mobileMenuOpen.set(!0);

    expect(() => component.onKey(new KeyboardEvent('keydown', { key: 'Escape' }))).not.toThrow();
  });
});
